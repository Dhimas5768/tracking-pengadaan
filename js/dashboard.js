(() => {
// Konfigurasi EmailJS
const EMAILJS_PUBLIC_KEY = 'doBRX2mGH7z8QEMgU';
const EMAILJS_SERVICE_ID = 'service_uxzwes8';
const EMAILJS_TEMPLATE_ID = 'template_7w55p9h';

if (window.emailjs && typeof window.emailjs.init === 'function') {
  window.emailjs.init(EMAILJS_PUBLIC_KEY);
}

function escapeHtml(value) {
  const entities = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type === 'error' ? 'toast-error' : 'toast-success'}`;
  toast.textContent = String(message);
  container.appendChild(toast);
  window.setTimeout(() => toast.remove(), 4000);
}

function getSafeFileUrl(value) {
  if (typeof value !== 'string' || value.length === 0) return '';

  try {
    const url = new URL(value, window.location.origin);
    const sameOrigin = url.origin === window.location.origin
      && url.protocol === window.location.protocol;
    return url.protocol === 'https:' || sameOrigin ? url.href : '';
  } catch {
    return '';
  }
}

// Fungsi pembantu untuk kirim email notifikasi
async function kirimNotifikasiEmail(permintaanId, statusBaru, picBaru, catatan) {
  const { data: docInfo, error } = await db
    .from('permintaan_barang')
    .select('no_dokumen, judul_permintaan, profiles(email)')
    .eq('id', permintaanId)
    .single();

  if (error) {
    console.error('Gagal memuat data penerima notifikasi:', error);
    return false;
  }

  const emailTujuan = String(docInfo?.profiles?.email || '').trim();
  if (!emailTujuan || /@agrinas\.co\.id$/i.test(emailTujuan)) return true;
  if (!window.emailjs || typeof window.emailjs.send !== 'function') return false;

  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      to_email: emailTujuan,
      no_dokumen: String(docInfo.no_dokumen || '').trim(),
      judul: String(docInfo.judul_permintaan || '').trim(),
      status_baru: String(statusBaru || '').trim(),
      pic_baru: String(picBaru || '').trim(),
      catatan: String(catatan || '-').trim()
    });
    return true;
  } catch (err) {
    console.error('Gagal kirim email:', err);
    return false;
  }
}

let currentUser = null;
let currentProfile = null;
let permintaanData = [];
let onlyMyActions = false;
let editingRevisionId = null;
const processingPermintaan = new Set();
const hpsStartTimeById = new Map();

const legacyStageByStatus = new Map([
  ['Menunggu Persetujuan Kepala Bagian', 2],
  ['Disetujui Kabag & Dikirim ke HPS', 4],
  ['Dikirim ke Bagian HPS', 4],
  ['Dikirim Ulang ke Bagian HPS', 4],
  ['Diterima HPS & Dalam Proses Pengadaan', 4],
  ['Diterima HPS & Koordinasi 3 Vendor', 4],
  ['Diproses HPS (Koordinasi 3 Vendor)', 4],
  ['Proses Pembelian Dimulai', 5],
  ['Proses Pembelian / Pencarian Barang', 5],
  ['Selesai (Barang Diterima Unit)', 6]
]);

function getTahapKode(item) {
  return legacyStageByStatus.get(item.status_saat_ini) ?? Number(item.tahap_kode);
}

function ekstrakWaktuMasukHps(logs) {
  if (!Array.isArray(logs) || logs.length === 0) return null;
  const sorted = [...logs].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

  let startIndex = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    const tahapNama = String(sorted[i].tahap_nama || '');
    const ket = String(sorted[i].keterangan || '');
    if (
      /^PIC Unit\b/i.test(tahapNama)
      || /^(?:Pengajuan ditolak dan dikembalikan|Dokumen dikembalikan agar spesifikasi|Pengajuan diterima untuk pembuatan KAK)/i.test(ket)
    ) {
      startIndex = i + 1;
      break;
    }
  }

  const currentCycleLogs = sorted.slice(startIndex);
  const entryLog = currentCycleLogs.find((log) =>
    /(?:diteruskan|dikirim(?: ulang)?) ke (?:bagian |tim )?hps|disetujui kabag.*hps/i.test(String(log.keterangan || ''))
  );
  if (entryLog?.created_at) return entryLog.created_at;

  const firstHpsLog = currentCycleLogs.find((log) =>
    /\bhps\b/i.test(String(log.tahap_nama || ''))
  );
  return firstHpsLog?.created_at || null;
}

async function muatWaktuMasukHps(data) {
  hpsStartTimeById.clear();
  const hpsIds = data
    .filter((item) => getTahapKode(item) === 4)
    .map((item) => item.id);

  if (hpsIds.length === 0) return;

  const logsByPermintaan = new Map();
  for (let start = 0; start < hpsIds.length; start += 100) {
    const batch = hpsIds.slice(start, start + 100);
    const { data: logs, error } = await db
      .from('tracking_logs')
      .select('permintaan_id,created_at,tahap_nama,keterangan')
      .in('permintaan_id', batch)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Gagal memuat waktu masuk HPS dari tracking_logs:', error);
      continue;
    }

    (logs || []).forEach((log) => {
      const key = String(log.permintaan_id);
      if (!logsByPermintaan.has(key)) logsByPermintaan.set(key, []);
      logsByPermintaan.get(key).push(log);
    });
  }

  logsByPermintaan.forEach((logs, key) => {
    const waktuMasuk = ekstrakWaktuMasukHps(logs);
    if (waktuMasuk) hpsStartTimeById.set(key, waktuMasuk);
  });
}

function hitungSelisihHari(item) {
  const waktuAcuan = (getTahapKode(item) === 4 && hpsStartTimeById.get(String(item.id)))
    || item.updated_at;
  return Math.floor((Date.now() - new Date(waktuAcuan).getTime()) / (1000 * 60 * 60 * 24));
}

function perbaruiRingkasan(data) {
  const sedangHps = data.filter((item) => getTahapKode(item) === 4);
  const lewatTarget = sedangHps.filter((item) => hitungSelisihHari(item) > 3);
  const selesai = data.filter((item) => getTahapKode(item) === 6);

  document.getElementById('kpiTotal').textContent = data.length;
  document.getElementById('kpiHps').textContent = sedangHps.length;
  document.getElementById('kpiSla').textContent = lewatTarget.length;
  document.getElementById('kpiSelesai').textContent = selesai.length;
  document.querySelector('.summary-card-alert').classList.toggle('has-overdue', lewatTarget.length > 0);
}

const KABAG_LABEL_BY_ROLE = {
  kabag_tanaman: 'Kabag Tanaman',
  kabag_traksi: 'Kabag Traksi',
  kabag_sdm: 'Kabag SDM',
  kabag_central: 'Kabag Central',
  kabag_pabrik: 'Kabag Region Pabrik',
  kabag_distrik: 'Kabag Distrik',
  kabag_teknik: 'Kabag Teknik',
  kabag_mekanisasi: 'Kabag Mekanisasi'
};

function isRoleKabag(role) {
  return Object.prototype.hasOwnProperty.call(KABAG_LABEL_BY_ROLE, role);
}

function isValidKabagTujuan(kode) {
  return isRoleKabag(kode);
}

function labelKabag(kode) {
  return KABAG_LABEL_BY_ROLE[kode] || '';
}

function namaKabagDokumen(item) {
  return labelKabag(item?.kabag_tujuan)
    || (isRoleKabag(currentProfile?.role) ? labelKabag(currentProfile.role) : '')
    || 'Kabag Tujuan';
}

function bolehAksiKabag(item) {
  return isRoleKabag(currentProfile?.role) && item?.kabag_tujuan === currentProfile.role;
}

function getPermintaanTerfilter() {
  const kataKunci = document.getElementById('searchPermintaan').value.trim().toLocaleLowerCase('id');
  const statusFilter = document.getElementById('filterStatus').value;
  const unitFilter = document.getElementById('filterUnitKerja').value;
  return permintaanData.filter((item) => {
    const cocokTeks = [
      item.no_dokumen,
      item.unit_kerja,
      labelKabag(item.kabag_tujuan),
      item.judul_permintaan
    ].some((nilai) => String(nilai || '').toLocaleLowerCase('id').includes(kataKunci));
    const tahap = getTahapKode(item);
    const cocokStatus = statusFilter === 'semua'
      || (statusFilter === 'revisi' && tahap === 1)
      || (statusFilter === 'kabag' && [2, 3].includes(tahap))
      || (statusFilter === 'hps' && tahap === 4)
      || (statusFilter === 'pembelian' && tahap === 5)
      || (statusFilter === 'selesai' && tahap === 6);
    const cocokAksiSaya = !onlyMyActions
      || (bolehAksiKabag(item) && [2, 3].includes(tahap))
      || (currentProfile?.role === 'hps' && tahap === 4)
      || (currentProfile?.role === 'pengadaan' && tahap === 5)
      || (currentProfile?.role === 'user' && tahap === 1 && item.is_revisi);

    return cocokTeks && cocokStatus && cocokAksiSaya
      && (!unitFilter || String(item.unit_kerja || '').toLocaleLowerCase('id') === unitFilter.toLocaleLowerCase('id'));
  });
}

let searchDebounceTimer = null;

function terapkanFilterPermintaan() {
  if (searchDebounceTimer !== null) {
    window.clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
  }
  renderTabelPermintaan(getPermintaanTerfilter());
}

document.getElementById('searchPermintaan').addEventListener('input', () => {
  if (searchDebounceTimer !== null) window.clearTimeout(searchDebounceTimer);
  searchDebounceTimer = window.setTimeout(() => {
    searchDebounceTimer = null;
    terapkanFilterPermintaan();
  }, 180);
});
document.getElementById('filterStatus').addEventListener('change', terapkanFilterPermintaan);
document.getElementById('filterUnitKerja').addEventListener('change', terapkanFilterPermintaan);
document.getElementById('filterAllDocs').addEventListener('click', () => {
  onlyMyActions = false;
  document.getElementById('searchPermintaan').value = '';
  document.getElementById('filterStatus').value = 'semua';
  document.getElementById('filterUnitKerja').value = '';
  perbaruiTombolFilterCepat();
  terapkanFilterPermintaan();
});
document.getElementById('filterMyActions').addEventListener('click', () => {
  onlyMyActions = true;
  perbaruiTombolFilterCepat();
  terapkanFilterPermintaan();
});

function perbaruiTombolFilterCepat() {
  const allButton = document.getElementById('filterAllDocs');
  const actionButton = document.getElementById('filterMyActions');
  allButton.classList.toggle('is-active', !onlyMyActions);
  actionButton.classList.toggle('is-active', onlyMyActions);
  allButton.setAttribute('aria-pressed', String(!onlyMyActions));
  actionButton.setAttribute('aria-pressed', String(onlyMyActions));
}

// 1. Cek Login & Ambil Role
async function initDashboard() {
  if (!db) {
    alert('Layanan sistem tidak dapat dimuat. Periksa koneksi internet lalu muat ulang halaman.');
    const tbody = document.getElementById('tabelBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="4" class="table-error">Layanan sistem gagal dimuat. Silakan muat ulang halaman.</td></tr>';
    }
    return;
  }

  const { data: authData, error: authError } = await db.auth.getUser();
  if (authError) {
    console.error('Gagal memeriksa sesi pengguna:', authError);
    alert('Sesi tidak dapat diperiksa. Silakan masuk kembali.');
    window.location.href = 'login.html';
    return;
  }

  const user = authData?.user;
  if (!user) {
    window.location.href = 'login.html';
    return;
  }
  currentUser = user;

  const { data: profil, error } = await db
    .from('profiles')
    .select('nama_lengkap,role')
    .eq('id', user.id)
    .single();

  if (error || !profil) {
    if (error) console.error('Gagal memuat profil pengguna:', error);
    alert('Profil pengguna tidak dapat dimuat. Hubungi administrator.');
    await db.auth.signOut().catch(() => {});
    window.location.href = 'login.html';
    return;
  }

  currentProfile = profil;
  const labelRoleNavbar = isRoleKabag(profil.role)
    ? labelKabag(profil.role)
    : String(profil.role || '').toUpperCase();
  document.getElementById('infoUser').textContent = `${profil.nama_lengkap} (${labelRoleNavbar})`;

  const roleHeading = isRoleKabag(profil.role)
    ? {
        title: `Dashboard ${labelKabag(profil.role)}`,
        subtitle: `Terima pengajuan divisi ${labelKabag(profil.role)}, siapkan KAK dan spek teknis, lalu teruskan ke Tim HPS.`
      }
    : {
        hps: {
          title: 'Dashboard Tim HPS',
          subtitle: 'Verifikasi dokumen masuk dan selesaikan pemeriksaan harga dengan target SLA 3 hari.'
        },
        pengadaan: {
          title: 'Dashboard Tim Pengadaan',
          subtitle: 'Monitoring proses pembelian dan penyelesaian barang ke unit.'
        },
        user: {
          title: 'Dashboard Pengajuan Unit',
          subtitle: 'Buat permintaan barang baru dan pantau status pengadaan.'
        }
      }[profil.role];

  if (roleHeading) {
    document.getElementById('dashboardTitle').textContent = roleHeading.title;
    document.getElementById('dashboardSubtitle').textContent = roleHeading.subtitle;
    document.title = `${roleHeading.title} - Tracking Pengadaan`;
  }

  if (profil.role === 'user') {
    document.getElementById('sectionFormUser').style.display = 'block';
  }

  muatDataPermintaan();
}

// 2. Muat Daftar Permintaan Barang
async function muatDataPermintaan() {
  const tbody = document.getElementById('tabelBody');
  const pageSize = 500;
  const semuaData = [];
  let start = 0;

  while (true) {
    let query = db
      .from('permintaan_barang')
      .select('id,no_dokumen,unit_kerja,kabag_tujuan,judul_permintaan,deskripsi_barang,file_kak_url,tahap_kode,created_at,updated_at,status_saat_ini,pic_saat_ini,is_revisi');

    if (isRoleKabag(currentProfile?.role)) {
      query = query.eq('kabag_tujuan', currentProfile.role);
    }

    const { data, error } = await query
      .order('updated_at', { ascending: false })
      .order('id', { ascending: false })
      .range(start, start + pageSize - 1);

    if (error) {
      console.error('Gagal memuat permintaan barang:', error);
      permintaanData = [];
      perbaruiRingkasan(permintaanData);
      tbody.innerHTML = '<tr><td colspan="4" class="table-error">Data permintaan gagal dimuat. Silakan coba lagi.</td></tr>';
      return;
    }

    const page = data || [];
    semuaData.push(...page);
    if (page.length < pageSize) break;
    start += pageSize;
  }

  permintaanData = isRoleKabag(currentProfile?.role)
    ? semuaData.filter((item) => item.kabag_tujuan === currentProfile.role)
    : semuaData;
  isiFilterUnitKerja(document.getElementById('filterUnitKerja'), permintaanData);
  await muatWaktuMasukHps(permintaanData);
  perbaruiRingkasan(permintaanData);
  terapkanFilterPermintaan();
}

const DAFTAR_KEBUN_UNIT = [
  'Kebun Ledo 1',
  'Kebun Ledo 2',
  'Kebun Ledo 3',
  'Kebun CP 1',
  'Kebun CP 2',
  'Kebun CP 3',
  'Kebun Wirata 1',
  'Kebun Wirata 2',
  'Kebun Wirata 3',
  'Kebun Wirata',
  'Kebun WHS 1',
  'Kebun WHS 2',
  'Kebun WHS 3',
  'Kebun LPA',
  'Kebun BJI',
  'Kebun Aset',
  'Kebun Workshop',
  'Kebun Central',
  'Kebun KMP',
  'PKS CP 1',
  'PKS CP 2',
  'PKS CP 3',
  'PKS Darmek',
  'PKS WHS',
  'PKS Ledo',
  'PKS Wirata',
  'CRO Pontianak',
  'Gudang Interport',
  'Dermaga Kartiasa',
  'KBL'
];

const VALID_KEBUN_UNIT_SET = new Set(DAFTAR_KEBUN_UNIT);

function isValidUnitKerja(unit) {
  return VALID_KEBUN_UNIT_SET.has(unit);
}

function isiFilterUnitKerja(select, data) {
  const selectedUnit = select.value;
  const unitsByKey = new Map();
  DAFTAR_KEBUN_UNIT.forEach((unit) => {
    unitsByKey.set(unit.toLocaleLowerCase('id'), unit);
  });

  const extraUnits = [];
  data.forEach((item) => {
    const unit = String(item.unit_kerja || '').trim();
    const key = unit.toLocaleLowerCase('id');
    if (unit && !unitsByKey.has(key)) {
      unitsByKey.set(key, unit);
      extraUnits.push(unit);
    }
  });
  extraUnits.sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }));

  const units = [...DAFTAR_KEBUN_UNIT, ...extraUnits];
  select.replaceChildren(new Option('Semua Kebun / Unit', ''));
  units.forEach((unit) => select.add(new Option(unit, unit)));
  const matchingUnit = units.find((unit) => unit.toLocaleLowerCase('id') === selectedUnit.toLocaleLowerCase('id'));
  if (matchingUnit) select.value = matchingUnit;
}

function getTanggalLaporan(item) {
  const date = [item.created_at, item.updated_at]
    .map((value) => new Date(value))
    .find((value) => !Number.isNaN(value.getTime())) || new Date(Number.NaN);
  if (Number.isNaN(date.getTime())) return { date, key: '' };
  const key = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
  return { date, key };
}

function sanitizeExcelCell(value) {
  const text = String(value ?? '');
  if (!text) return '-';
  return /^[\s\t]*[=+\-@]/.test(text) ? `'${text}` : text;
}

document.getElementById('btnExportExcel').addEventListener('click', () => {
  const startDate = document.getElementById('reportStartDate').value;
  const endDate = document.getElementById('reportEndDate').value;
  if (startDate && endDate && startDate > endDate) {
    showToast('Tanggal mulai tidak boleh melewati tanggal akhir.', 'error');
    return;
  }
  if (!window.XLSX) {
    console.error('Library SheetJS tidak tersedia.');
    showToast('Fitur export belum siap. Muat ulang halaman dan coba lagi.', 'error');
    return;
  }

  const exportData = getPermintaanTerfilter().filter((item) => {
    const { key } = getTanggalLaporan(item);
    if (!key) return false;
    return (!startDate || key >= startDate) && (!endDate || key <= endDate);
  });

  if (exportData.length === 0) {
    showToast('Tidak ada data pada rentang tanggal dan filter yang dipilih.', 'error');
    return;
  }

  const rows = exportData.map((item, index) => {
    const { date } = getTanggalLaporan(item);
    const updatedAt = new Date(item.updated_at);
    return {
      No: index + 1,
      'Tanggal Pengajuan': sanitizeExcelCell(date.toLocaleDateString('id-ID')),
      'Update Terakhir': Number.isNaN(updatedAt.getTime()) ? '-' : sanitizeExcelCell(updatedAt.toLocaleString('id-ID')),
      'No. Surat': sanitizeExcelCell(item.no_dokumen),
      'Kebun / Unit': sanitizeExcelCell(item.unit_kerja),
      'Kabag Tujuan': sanitizeExcelCell(labelKabag(item.kabag_tujuan)),
      'Nama Permintaan Barang': sanitizeExcelCell(item.judul_permintaan),
      Deskripsi: sanitizeExcelCell(item.deskripsi_barang),
      'PIC Saat Ini': sanitizeExcelCell(item.pic_saat_ini),
      'Status Terkini': sanitizeExcelCell(item.status_saat_ini),
      Realisasi: sanitizeExcelCell(getTahapKode(item) === 6 ? 'Sudah Selesai' : 'Belum Selesai')
    };
  });

  const now = new Date();
  const dateName = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');

  try {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Pengadaan');
    XLSX.writeFile(workbook, `Laporan_Pengadaan_${dateName}.xlsx`);
    showToast(`Laporan Excel berhasil diekspor (${rows.length} dokumen).`);
  } catch (error) {
    console.error('Gagal menghasilkan laporan Excel:', error);
    showToast('Laporan Excel gagal dibuat. Silakan coba lagi.', 'error');
  }
});

function renderTabelPermintaan(data) {
  const tbody = document.getElementById('tabelBody');
  if (data.length === 0) {
    const pesan = permintaanData.length === 0
      ? 'Belum ada permintaan barang.'
      : 'Tidak ada permintaan yang sesuai dengan pencarian atau filter.';
    tbody.innerHTML = `<tr><td colspan="4" class="table-empty">${pesan}</td></tr>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  data.forEach((item) => {
    const selisihHari = hitungSelisihHari(item);
    let badgeSla = '';

    const tahap = getTahapKode(item);
    if (tahap === 4 && Number.isFinite(selisihHari)) {
      if (selisihHari > 3) {
        badgeSla = `<br><span class="tag-stuck">Lewat target 3 hari (${selisihHari} hari)</span>`;
      } else {
        badgeSla = `<br><span class="tag-target">Target 3 hari (Hari ke-${Math.max(0, selisihHari) + 1})</span>`;
      }
    }

    const safeFileUrl = getSafeFileUrl(item.file_kak_url);
    const linkSpek = safeFileUrl
      ? `<br><a href="${escapeHtml(safeFileUrl)}" target="_blank" rel="noopener noreferrer" class="link-file">Lihat spek teknis</a>`
      : `<br><span class="table-muted">${item.file_kak_url ? 'Lampiran tidak tersedia' : 'Tanpa lampiran spek'}</span>`;

    const deskripsiHtml = item.deskripsi_barang
      ? `<div class="table-description">${escapeHtml(item.deskripsi_barang)}</div>`
      : '';

    const tombolAksi = buatTombolAksi(item);
    const kelasStatus = statusClass(tahap);
    const labelTujuan = labelKabag(item.kabag_tujuan) || '-';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <strong class="table-doc-number">${escapeHtml(item.no_dokumen)}</strong>
        <div class="table-unit">${escapeHtml(item.unit_kerja || '-')}</div>
        <div class="table-muted">Tujuan: <strong>${escapeHtml(labelTujuan)}</strong></div>
      </td>
      <td>
        <strong>${escapeHtml(item.judul_permintaan)}</strong>
        ${deskripsiHtml}
        ${linkSpek}
      </td>
      <td>
        <span class="tag-status ${kelasStatus}">${escapeHtml(item.status_saat_ini)}</span>
        <div class="table-pic">PIC: <strong>${escapeHtml(item.pic_saat_ini)}</strong></div>
        ${badgeSla}
      </td>
      <td>${tombolAksi}</td>
    `;
    fragment.appendChild(tr);
  });
  tbody.replaceChildren(fragment);
}

function statusClass(tahap) {
  if (tahap === 1) return 'tag-revisi';
  if (tahap === 6) return 'tag-status-selesai';
  if (tahap === 5) return 'tag-status-pembelian';
  if (tahap === 4) return 'tag-status-hps';
  return 'tag-status-kabag';
}

// 3. Tombol Aksi Sesuai Alur (User -> Kepala Bagian -> HPS -> Pengadaan)
function buatTombolAksi(item) {
  const role = currentProfile.role;
  const tahap = getTahapKode(item);
  const actionButton = (action, className, label) => `
    <button type="button" class="btn-sm ${className}" data-action="${action}" data-id="${escapeHtml(item.id)}">${label}</button>
  `;
  const historyButton = actionButton('view-history', 'btn-history', 'Riwayat');
  const actionGroup = (buttons) => `<div class="action-buttons">${buttons}${historyButton}</div>`;

  // Tahap 1: Revisi kembali ke User / PIC Unit
  if (role === 'user' && tahap === 1 && item.is_revisi) {
    return actionGroup(actionButton('resubmit', 'btn-green', 'Perbaiki & Kirim Ulang ke Kabag'));
  }

  // Tahap 2: Kepala Bagian sesuai kabag_tujuan menerima atau mengembalikan pengajuan
  if (bolehAksiKabag(item) && tahap === 2) {
    return actionGroup(`
      ${actionButton('accept-kabag', 'btn-green', 'Terima & Proses')}
      ${actionButton('reject-kabag', 'btn-danger', 'Tolak / Kembalikan')}
    `);
  }

  // Tahap 3: Kepala Bagian sesuai kabag_tujuan memperbarui progres berulang, menyelesaikan KAK, atau mengembalikan ke User
  if (bolehAksiKabag(item) && tahap === 3) {
    return actionGroup(`
      ${actionButton('update-kabag', 'btn-green-outline', 'Update Progres')}
      ${actionButton('complete-kak', 'btn-green', 'Selesai KAK & Lanjut ke Tim HPS')}
      ${actionButton('reject-kabag', 'btn-danger', 'Tolak / Kembalikan ke User')}
    `);
  }

  // Tahap 4: HPS dapat mencatat progres berulang, meneruskan, atau meminta revisi.
  if (role === 'hps' && tahap === 4) {
    return actionGroup(`
      ${actionButton('update-hps', 'btn-green-outline', 'Update Progres HPS')}
      ${actionButton('forward-procurement', 'btn-green', 'Teruskan ke Pengadaan')}
      ${actionButton('revise-spec', 'btn-danger', 'Revisi Spek')}
    `);
  }

  // Tahap 5: hanya Tim Pengadaan yang dapat memperbarui progres atau closing.
  if (tahap === 5) {
    if (role === 'pengadaan') {
      return actionGroup(`
        ${actionButton('update-procurement', 'btn-green-outline', 'Update Progres Pengadaan')}
        ${actionButton('complete', 'btn-green', 'Closing / Barang Diterima')}
      `);
    }
    return actionGroup('<span class="table-waiting">Diproses Tim Pengadaan</span>');
  }

  if (tahap === 6) {
    return actionGroup('<span class="table-complete">Selesai</span>');
  }

  return actionGroup(`<span class="table-waiting">Menunggu ${escapeHtml(item.pic_saat_ini)}</span>`);
}

async function mulaiModeRevisi(item) {
  if (currentProfile?.role !== 'user' || getTahapKode(item) !== 1 || !item.is_revisi) {
    showToast('Permintaan ini tidak sedang menunggu perbaikan dari unit.', 'error');
    return;
  }
  if (editingRevisionId) return;

  editingRevisionId = String(item.id);
  const submitButton = document.getElementById('btnKirimPengajuan');
  submitButton.textContent = 'Memuat Data Revisi...';
  submitButton.disabled = true;

  const { data: previousNotes, error } = await db
    .from('tracking_logs')
    .select('catatan,created_at')
    .eq('permintaan_id', item.id)
    .ilike('tahap_nama', 'PIC Unit%')
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) {
    console.error('Gagal memuat catatan pengajuan sebelumnya:', error);
    showToast('Catatan sebelumnya tidak dapat dimuat. Anda tetap bisa memperbaiki data dan mengisi catatan kembali.', 'error');
  }

  const statusMatch = String(item.status_saat_ini || '').match(/^Dikembalikan\s+(?:Kabag(?:\s+[^:]+)?|HPS)\s*:\s*(.*)$/i);
  const alasan = statusMatch?.[1]?.trim() || 'Alasan penolakan tidak tersedia.';

  document.getElementById('noDokumen').value = item.no_dokumen || '';
  document.getElementById('unitKerja').value = item.unit_kerja || '';
  document.getElementById('kabagTujuan').value = isValidKabagTujuan(item.kabag_tujuan) ? item.kabag_tujuan : '';
  document.getElementById('judulPermintaan').value = item.judul_permintaan || '';
  document.getElementById('deskripsiBarang').value = item.deskripsi_barang || '';
  document.getElementById('catatanAwal').value = previousNotes?.[0]?.catatan || '';
  document.getElementById('fileKak').value = '';

  document.getElementById('revisionDocumentNumber').textContent = item.no_dokumen || '-';
  document.getElementById('revisionReason').textContent = alasan;
  document.getElementById('revisionModeBanner').style.display = 'block';
  submitButton.textContent = 'Simpan Perbaikan & Kirim Ulang ke Kabag Tujuan';
  submitButton.disabled = false;
  document.getElementById('formPengajuan').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function keluarModeRevisi() {
  editingRevisionId = null;
  document.getElementById('formPengajuan').reset();
  document.getElementById('revisionModeBanner').style.display = 'none';
  document.getElementById('btnKirimPengajuan').textContent = 'Kirim ke Kabag Tujuan';
  document.getElementById('btnKirimPengajuan').disabled = false;
}

document.getElementById('btnCancelRevision').addEventListener('click', keluarModeRevisi);

const historyModal = document.getElementById('historyModal');
const historyModalList = document.getElementById('historyModalList');
const historyModalFeedback = document.getElementById('historyModalFeedback');
let activeHistoryRequestId = 0;
let lastHistoryTrigger = null;

function tutupModalRiwayat() {
  if (!historyModal || historyModal.hidden) return;
  activeHistoryRequestId += 1;
  historyModal.hidden = true;
  document.body.classList.remove('modal-open');
  if (lastHistoryTrigger && typeof lastHistoryTrigger.focus === 'function') {
    lastHistoryTrigger.focus();
  }
  lastHistoryTrigger = null;
}

async function bukaModalRiwayat(item, triggerButton) {
  if (!historyModal) return;
  const requestId = ++activeHistoryRequestId;
  lastHistoryTrigger = triggerButton || null;

  document.getElementById('historyModalNoDok').textContent = item.no_dokumen || '-';
  document.getElementById('historyModalUnit').textContent = item.unit_kerja || '-';
  document.getElementById('historyModalKabag').textContent = labelKabag(item.kabag_tujuan) || '-';
  document.getElementById('historyModalTitle').textContent = item.judul_permintaan || 'Riwayat Perjalanan Dokumen';
  document.getElementById('historyModalStatus').textContent =
    `Status terkini: ${item.status_saat_ini || '-'} · Posisi: ${item.pic_saat_ini || '-'}`;

  historyModalList.replaceChildren();
  historyModalFeedback.className = 'table-muted';
  historyModalFeedback.textContent = 'Memuat riwayat dokumen…';
  historyModalFeedback.hidden = false;

  historyModal.hidden = false;
  document.body.classList.add('modal-open');
  document.getElementById('btnCloseHistoryModal')?.focus();

  const { data: logs, error } = await db
    .from('tracking_logs')
    .select('created_at,tahap_nama,keterangan,catatan')
    .eq('permintaan_id', item.id)
    .order('created_at', { ascending: false });

  if (requestId !== activeHistoryRequestId) return;

  if (error) {
    console.error('Gagal memuat riwayat tracking dokumen:', error);
    historyModalFeedback.className = 'table-error';
    historyModalFeedback.textContent = 'Gagal memuat riwayat dokumen. Silakan coba lagi.';
    return;
  }

  const daftarLog = logs || [];
  if (daftarLog.length === 0) {
    historyModalFeedback.className = 'table-muted';
    historyModalFeedback.textContent = 'Belum ada catatan riwayat untuk dokumen ini.';
    return;
  }

  historyModalFeedback.hidden = true;
  daftarLog.forEach((log) => {
    const waktu = new Date(log.created_at).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const li = document.createElement('li');
    li.className = 'timeline-item';

    const timeEl = document.createElement('div');
    timeEl.className = 'timeline-time';
    timeEl.textContent = `${waktu} | ${log.tahap_nama || '-'}`;

    const statusEl = document.createElement('div');
    statusEl.className = 'timeline-status';
    statusEl.textContent = log.keterangan || '-';

    li.append(timeEl, statusEl);

    const catatanText = String(log.catatan || '').trim();
    const keteranganText = String(log.keterangan || '').trim();
    if (catatanText && catatanText !== keteranganText) {
      const noteEl = document.createElement('div');
      noteEl.className = 'timeline-note';
      noteEl.textContent = `Catatan: ${catatanText}`;
      li.appendChild(noteEl);
    }

    historyModalList.appendChild(li);
  });
}

document.getElementById('btnCloseHistoryModal')?.addEventListener('click', tutupModalRiwayat);
document.getElementById('btnCloseHistoryFooter')?.addEventListener('click', tutupModalRiwayat);
historyModal?.addEventListener('click', (event) => {
  if (event.target === historyModal) tutupModalRiwayat();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && historyModal && !historyModal.hidden) {
    tutupModalRiwayat();
  }
});

document.getElementById('tabelBody').addEventListener('click', async (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const button = target?.closest('button[data-action][data-id]');
  if (!button) return;

  const item = permintaanData.find((row) => String(row.id) === button.dataset.id);
  if (!item) {
    showToast('Data permintaan tidak ditemukan. Muat ulang halaman dan coba lagi.', 'error');
    return;
  }

  switch (button.dataset.action) {
    case 'view-history':
      await bukaModalRiwayat(item, button);
      break;
    case 'resubmit':
      await mulaiModeRevisi(item);
      break;
    case 'accept-kabag': {
      if (!bolehAksiKabag(item)) {
        showToast('Dokumen ini bukan antrean divisi Kabag Anda.', 'error');
        return;
      }
      const namaKabag = namaKabagDokumen(item);
      prosesTahap(item.id, 3, `Diterima ${namaKabag} (Pembuatan KAK & Spek Teknis)`, namaKabag, namaKabag, `Pengajuan diterima untuk pembuatan KAK dan spek teknis (${namaKabag})`, false, {
        successMessage: `Pengajuan berhasil diterima ${namaKabag} dan masuk proses pembuatan KAK.`
      });
      break;
    }
    case 'reject-kabag': {
      if (!bolehAksiKabag(item)) {
        showToast('Dokumen ini bukan antrean divisi Kabag Anda.', 'error');
        return;
      }
      const namaKabag = namaKabagDokumen(item);
      prosesTahap(item.id, 1, `Dikembalikan ${namaKabag}: `, item.unit_kerja || 'PIC Unit', namaKabag, `Pengajuan ditolak dan dikembalikan kepada unit oleh ${namaKabag}`, true, {
        requiredReason: true,
        maxReasonLength: 250,
        statusPrefix: `Dikembalikan ${namaKabag}: `,
        confirmMessage: 'Yakin ingin mengembalikan dokumen ini ke unit untuk revisi?',
        successMessage: 'Dokumen berhasil dikembalikan untuk revisi.'
      });
      break;
    }
    case 'update-kabag':
      if (!bolehAksiKabag(item)) {
        showToast('Dokumen ini bukan antrean divisi Kabag Anda.', 'error');
        return;
      }
      updateProgres(item.id, 'kabag');
      break;
    case 'complete-kak': {
      if (!bolehAksiKabag(item)) {
        showToast('Dokumen ini bukan antrean divisi Kabag Anda.', 'error');
        return;
      }
      const namaKabag = namaKabagDokumen(item);
      prosesTahap(item.id, 4, `KAK & Spek Teknis selesai (${namaKabag}), diteruskan ke Bagian HPS`, 'Bagian HPS', namaKabag, `KAK dan spek teknis telah selesai oleh ${namaKabag} dan diteruskan ke Bagian HPS`, false, {
        successMessage: 'KAK berhasil diselesaikan dan diteruskan ke Tim HPS.'
      });
      break;
    }
    case 'update-hps':
      updateProgres(item.id, 'hps');
      break;
    case 'forward-procurement':
      if (currentProfile?.role !== 'hps' || getTahapKode(item) !== 4) {
        showToast('Hanya Tim HPS yang dapat meneruskan dokumen pada tahap HPS.', 'error');
        return;
      }
      prosesTahap(item.id, 5, 'Verifikasi harga HPS selesai, diteruskan ke Tim Pengadaan', 'Tim Pengadaan', 'Bagian HPS', 'Verifikasi harga HPS selesai dan dokumen diteruskan ke Tim Pengadaan', false, {
        successMessage: 'Dokumen berhasil diteruskan ke Tim Pengadaan.'
      });
      break;
    case 'revise-spec':
      if (currentProfile?.role !== 'hps' || getTahapKode(item) !== 4) {
        showToast('Hanya Tim HPS yang dapat meminta revisi spesifikasi pada tahap HPS.', 'error');
        return;
      }
      prosesTahap(item.id, 1, 'Dikembalikan HPS: ', item.unit_kerja || 'PIC Unit', 'Bagian HPS', 'Dokumen dikembalikan agar spesifikasi teknis diperbaiki', true, {
        requiredReason: true,
        maxReasonLength: 250,
        statusPrefix: 'Dikembalikan HPS: ',
        confirmMessage: 'Yakin ingin mengembalikan spesifikasi ini ke unit untuk revisi?',
        successMessage: 'Dokumen berhasil dikembalikan ke unit untuk revisi.'
      });
      break;
    case 'update-procurement':
      updateProgres(item.id, 'pengadaan');
      break;
    case 'complete':
      if (currentProfile?.role !== 'pengadaan' || getTahapKode(item) !== 5) {
        showToast('Hanya Tim Pengadaan yang dapat melakukan closing dokumen pada tahap pengadaan.', 'error');
        return;
      }
      prosesTahap(item.id, 6, 'Selesai - Barang telah diterima di lokasi / PIC Unit', 'Selesai', currentProfile.nama_lengkap, 'Proses pengadaan selesai dan barang telah diterima oleh unit pengaju', false, {
        confirmMessage: 'Konfirmasi closing: pastikan barang sudah diterima oleh unit sebelum menandai dokumen selesai.',
        successMessage: 'Pengadaan berhasil di-closing (Selesai).'
      });
      break;
    default:
      break;
  }
});

// 4. Form Pengajuan Baru oleh USER / PIC Unit
document.getElementById('formPengajuan').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (currentProfile?.role !== 'user') {
    showToast('Hanya akun pemohon unit yang dapat mengirim pengajuan.', 'error');
    return;
  }
  const btn = document.getElementById('btnKirimPengajuan');
  const noDok = document.getElementById('noDokumen').value.trim();
  const unitKerja = document.getElementById('unitKerja').value.trim();
  const kabagTujuan = document.getElementById('kabagTujuan').value.trim();
  const judul = document.getElementById('judulPermintaan').value.trim();
  const deskripsi = document.getElementById('deskripsiBarang').value.trim();
  const catatan = document.getElementById('catatanAwal').value.trim();
  const fileInput = document.getElementById('fileKak');

  if (
    !noDok || noDok.length > 50
    || !isValidUnitKerja(unitKerja)
    || !isValidKabagTujuan(kabagTujuan)
    || !judul || judul.length > 150
    || !deskripsi || deskripsi.length > 1000
    || catatan.length > 500
  ) {
    showToast('Periksa kembali isian. Pastikan Unit Kerja dan Tujuan Kabag valid serta batas karakter sesuai (nomor 50, nama barang 150, deskripsi 1.000, catatan 500).', 'error');
    return;
  }

  const namaKabagTujuan = labelKabag(kabagTujuan);

  const file = fileInput.files[0];
  if (file) {
    const allowedMimeTypes = new Set(['application/pdf', 'image/jpeg', 'image/png']);
    const extension = file.name.match(/\.(pdf|jpe?g|png)$/i)?.[0];
    if (
      file.size === 0
      || file.size > 5 * 1024 * 1024
      || !allowedMimeTypes.has(file.type.toLowerCase())
      || !extension
    ) {
      showToast('Pilih PDF, JPG, JPEG, atau PNG berukuran maksimal 5 MB.', 'error');
      return;
    }
  }

  btn.textContent = 'Mengirim...';
  btn.disabled = true;
  const revisionId = editingRevisionId;
  const isRevision = revisionId !== null;
  const revisionItem = isRevision
    ? permintaanData.find((item) => String(item.id) === revisionId)
    : null;

  const resetSubmitButton = () => {
    btn.textContent = isRevision
      ? 'Simpan Perbaikan & Kirim Ulang ke Kabag Tujuan'
      : 'Kirim ke Kabag Tujuan';
    btn.disabled = false;
  };

  if (isRevision && !revisionItem) {
    showToast('Data revisi tidak ditemukan. Muat ulang halaman dan coba lagi.', 'error');
    resetSubmitButton();
    return;
  }

  const escapedNoDok = noDok.replace(/[\\%_]/g, '\\$&');
  let checkQuery = db
    .from('permintaan_barang')
    .select('id,no_dokumen')
    .ilike('no_dokumen', escapedNoDok);
  if (isRevision) {
    checkQuery = checkQuery.neq('id', revisionId);
  }
  const { data: existingDocs, error: checkError } = await checkQuery.limit(10);

  if (checkError) {
    console.error('Gagal memeriksa duplikasi nomor dokumen:', checkError);
    showToast('Gagal memeriksa ketersediaan nomor dokumen. Silakan coba lagi.', 'error');
    resetSubmitButton();
    return;
  }

  const isDuplicate = (existingDocs || []).some(
    (row) => (!isRevision || String(row.id) !== String(revisionId))
      && String(row.no_dokumen || '').trim().toLocaleLowerCase('id') === noDok.toLocaleLowerCase('id')
  );

  if (isDuplicate) {
    showToast(`Nomor dokumen "${noDok}" sudah pernah dipakai. Gunakan nomor dokumen lain.`, 'error');
    resetSubmitButton();
    return;
  }

  let fileUrl = isRevision ? (revisionItem.file_kak_url || null) : null;

  if (file) {
    const extension = file.name.match(/\.(pdf|jpe?g|png)$/i)[0].toLowerCase();
    const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}${extension}`;

    const { error: uploadError } = await db.storage
      .from('dokumen-pengadaan')
      .upload(fileName, file);

    if (uploadError) {
      console.error('Gagal mengunggah dokumen spesifikasi:', uploadError);
      showToast('Dokumen spesifikasi gagal diunggah. Silakan coba lagi.', 'error');
      btn.textContent = isRevision
        ? 'Simpan Perbaikan & Kirim Ulang ke Kabag Tujuan'
        : 'Kirim ke Kabag Tujuan';
      btn.disabled = false;
      return;
    }

    const { data: publicData } = db.storage
      .from('dokumen-pengadaan')
      .getPublicUrl(fileName);

    fileUrl = publicData.publicUrl;
  }

  if (isRevision) {
    const statusBaru = `Perbaikan dikirim ulang, menunggu verifikasi ${namaKabagTujuan}`;
    const { data: updatedRevision, error: updateError } = await db
      .from('permintaan_barang')
      .update({
        no_dokumen: noDok,
        unit_kerja: unitKerja,
        kabag_tujuan: kabagTujuan,
        judul_permintaan: judul,
        deskripsi_barang: deskripsi,
        file_kak_url: fileUrl,
        tahap_kode: 2,
        is_revisi: false,
        status_saat_ini: statusBaru,
        pic_saat_ini: namaKabagTujuan,
        updated_at: new Date().toISOString()
      })
      .eq('id', revisionId)
      .select('id');

    if (updateError || !updatedRevision || updatedRevision.length === 0) {
      if (updateError) {
        console.error('Gagal menyimpan perbaikan pengajuan:', updateError);
      } else {
        console.error('Update perbaikan tidak mengembalikan baris permintaan.');
      }
      showToast('Perbaikan ditolak atau tidak tersimpan. Periksa akses Anda lalu coba lagi.', 'error');
      btn.textContent = 'Simpan Perbaikan & Kirim Ulang ke Kabag Tujuan';
      btn.disabled = false;
      return;
    }

    const { error: logError } = await db.from('tracking_logs').insert([{
      permintaan_id: revisionId,
      tahap_nama: `PIC Unit (${unitKerja})`,
      keterangan: statusBaru,
      catatan: catatan || deskripsi,
      updated_by: currentUser.id
    }]);

    if (logError) {
      console.error('Perbaikan tersimpan, tetapi tracking log gagal disimpan:', logError);
      showToast('Perbaikan tersimpan, tetapi riwayat belum berhasil dicatat. Hubungi administrator.', 'error');
    }

    const notificationSent = await kirimNotifikasiEmail(
      revisionId,
      statusBaru,
      namaKabagTujuan,
      catatan || deskripsi
    );
    if (!notificationSent) {
      showToast('Perbaikan tersimpan, tetapi notifikasi email gagal dikirim.', 'error');
    } else if (!logError) {
      showToast(`Perbaikan berhasil disimpan dan dikirim ulang ke ${namaKabagTujuan}.`);
    }

    keluarModeRevisi();
    await muatDataPermintaan();
    return;
  }

  // Permintaan baru masuk ke tahap verifikasi Kabag Tujuan yang dipilih.
  const statusAwal = `Menunggu verifikasi ${namaKabagTujuan}`;
  const { data: newDoc, error: insertError } = await db
    .from('permintaan_barang')
    .insert([{
      no_dokumen: noDok,
      unit_kerja: unitKerja,
      kabag_tujuan: kabagTujuan,
      judul_permintaan: judul,
      deskripsi_barang: deskripsi,
      pemohon_id: currentUser.id,
      file_kak_url: fileUrl,
      tahap_kode: 2,
      status_saat_ini: statusAwal,
      pic_saat_ini: namaKabagTujuan,
      is_revisi: false
    }])
    .select('id')
    .single();

  if (insertError || !newDoc?.id) {
    if (insertError) {
      console.error('Gagal menyimpan pengajuan:', insertError);
    } else {
      console.error('Pengajuan tersimpan tanpa ID permintaan yang dapat digunakan.');
    }
    showToast('Pengajuan gagal disimpan. Silakan coba lagi.', 'error');
    btn.textContent = 'Kirim ke Kabag Tujuan';
    btn.disabled = false;
    return;
  }

  const { error: logError } = await db.from('tracking_logs').insert([{
    permintaan_id: newDoc.id,
    tahap_nama: `PIC Unit (${unitKerja})`,
    keterangan: `Permintaan barang dikirim ke ${namaKabagTujuan} (${statusAwal})`,
    catatan: catatan || deskripsi,
    updated_by: currentUser.id
  }]);

  if (logError) {
    console.error('Pengajuan tersimpan, tetapi tracking log gagal disimpan:', logError);
    showToast('Pengajuan tersimpan, tetapi riwayat belum berhasil dicatat. Hubungi administrator.', 'error');
  } else {
    showToast(`Pengajuan No. ${noDok} (${unitKerja}) berhasil dikirim ke ${namaKabagTujuan}.`);
  }

  document.getElementById('formPengajuan').reset();
  btn.textContent = 'Kirim ke Kabag Tujuan';
  btn.disabled = false;
  await muatDataPermintaan();
});

// 5. Fungsi Update Tahap Umum
async function prosesTahap(id, tahapBaru, statusBaru, picBaru, tahapNamaLog, keteranganLog, isRevisi, reasonOptions = {}) {
  const item = permintaanData.find((row) => String(row.id) === String(id));
  if (!item) {
    showToast('Data permintaan tidak ditemukan. Muat ulang halaman dan coba lagi.', 'error');
    return;
  }

  const tahapSaatIni = getTahapKode(item);
  if (tahapBaru === 6 && (currentProfile?.role !== 'pengadaan' || tahapSaatIni !== 5)) {
    showToast('Hanya Tim Pengadaan yang dapat menandai barang telah diterima pada tahap pengadaan.', 'error');
    return;
  }
  if (tahapBaru === 5 && (currentProfile?.role !== 'hps' || tahapSaatIni !== 4)) {
    showToast('Hanya Tim HPS yang dapat meneruskan dokumen ke Tim Pengadaan.', 'error');
    return;
  }
  if (tahapBaru === 3 && (!bolehAksiKabag(item) || tahapSaatIni !== 2)) {
    showToast('Anda tidak memiliki akses untuk menerima pengajuan ini.', 'error');
    return;
  }
  if (tahapBaru === 4 && (!bolehAksiKabag(item) || tahapSaatIni !== 3)) {
    showToast('Anda tidak memiliki akses untuk menyelesaikan KAK dokumen ini.', 'error');
    return;
  }
  if (tahapBaru === 1) {
    const bolehTolakKabag = [2, 3].includes(tahapSaatIni) && bolehAksiKabag(item);
    const bolehTolakHps = tahapSaatIni === 4 && currentProfile?.role === 'hps';
    if (!bolehTolakKabag && !bolehTolakHps) {
      showToast('Anda tidak memiliki akses untuk mengembalikan dokumen ini.', 'error');
      return;
    }
  }

  const lockKey = String(id);
  if (processingPermintaan.has(lockKey)) return;
  processingPermintaan.add(lockKey);

  try {
    const promptLabel = reasonOptions.requiredReason
      ? `Masukkan alasan (wajib${reasonOptions.maxReasonLength ? `, maksimal ${reasonOptions.maxReasonLength} karakter` : ''}) untuk aksi "${keteranganLog}":`
      : `Masukkan catatan untuk aksi "${keteranganLog}" (boleh dikosongkan):`;
    const catatanInput = window.prompt(promptLabel);
    if (catatanInput === null) return;

    const catatan = reasonOptions.requiredReason ? catatanInput.trim() : catatanInput;
    if (reasonOptions.requiredReason && !catatan) {
      showToast('Alasan wajib diisi. Aksi dibatalkan.', 'error');
      return;
    }

    if (reasonOptions.maxReasonLength && catatan.length > reasonOptions.maxReasonLength) {
      showToast(`Alasan maksimal ${reasonOptions.maxReasonLength} karakter. Aksi dibatalkan.`, 'error');
      return;
    }

    if (reasonOptions.confirmMessage && !window.confirm(reasonOptions.confirmMessage)) return;

    const statusFinal = reasonOptions.statusPrefix
      ? `${reasonOptions.statusPrefix}${catatan}`
      : statusBaru;

    const { data: updatedRows, error } = await db
      .from('permintaan_barang')
      .update({
        tahap_kode: tahapBaru,
        status_saat_ini: statusFinal,
        pic_saat_ini: picBaru,
        is_revisi: isRevisi,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('id');

    if (error || !updatedRows || updatedRows.length === 0) {
      if (error) {
        console.error('Gagal memperbarui status permintaan:', error);
      } else {
        console.error('Update status tidak mengembalikan baris permintaan.');
      }
      showToast('Perubahan ditolak atau tidak tersimpan. Periksa akses Anda lalu coba lagi.', 'error');
      return;
    }

    const { error: logError } = await db.from('tracking_logs').insert([{
      permintaan_id: id,
      tahap_nama: tahapNamaLog,
      keterangan: keteranganLog,
      catatan: catatan,
      updated_by: currentUser.id
    }]);

    if (logError) {
      console.error('Status diperbarui, tetapi tracking log gagal disimpan:', logError);
      showToast('Status diperbarui, tetapi riwayat belum berhasil dicatat. Hubungi administrator.', 'error');
    }

    const notificationSent = await kirimNotifikasiEmail(id, statusFinal, picBaru, catatan);
    if (!notificationSent) {
      showToast('Status tersimpan, tetapi notifikasi email gagal dikirim.', 'error');
    } else if (!logError) {
      showToast(reasonOptions.successMessage || 'Status permintaan berhasil diperbarui.');
    }

    await muatDataPermintaan();
  } finally {
    processingPermintaan.delete(lockKey);
  }
}

// 6. Catatan progres berulang untuk Kabag, HPS, dan Tim Pengadaan.
async function updateProgres(id, tim) {
  const lockKey = String(id);
  if (processingPermintaan.has(lockKey)) return;
  processingPermintaan.add(lockKey);

  try {
    const item = permintaanData.find((row) => String(row.id) === String(id));
    const namaKabagAktif = namaKabagDokumen(item);
    const timConfig = {
      kabag: {
        expectedStage: 3,
        hasAccess: () => bolehAksiKabag(item),
        namaTim: namaKabagAktif,
        tahapNama: currentProfile?.nama_lengkap || namaKabagAktif
      },
      hps: {
        expectedStage: 4,
        hasAccess: () => currentProfile?.role === 'hps',
        namaTim: 'HPS',
        tahapNama: 'Tim HPS'
      },
      pengadaan: {
        expectedStage: 5,
        hasAccess: () => currentProfile?.role === 'pengadaan',
        namaTim: 'Pengadaan',
        tahapNama: 'Tim Pengadaan'
      }
    }[tim];

    if (!timConfig || !timConfig.hasAccess()) {
      showToast('Anda tidak memiliki akses untuk memperbarui progres dokumen ini.', 'error');
      return;
    }

    const tahap = item ? getTahapKode(item) : 0;
    if (!item || tahap !== timConfig.expectedStage) {
      showToast('Tahap permintaan sudah berubah. Muat ulang data sebelum memperbarui progres.', 'error');
      return;
    }

    const { namaTim, tahapNama } = timConfig;
    const progres = window.prompt(`Masukkan progres ${namaTim} (wajib, maksimal 300 karakter):`);
    if (progres === null) return;
    const statusFinal = progres.trim();
    if (!statusFinal) {
      showToast('Progres wajib diisi. Aksi dibatalkan.', 'error');
      return;
    }
    if (statusFinal.length > 300) {
      showToast('Progres maksimal 300 karakter. Aksi dibatalkan.', 'error');
      return;
    }

    const { data: updatedRows, error } = await db
      .from('permintaan_barang')
      .update({
        status_saat_ini: statusFinal,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('id');

    if (error || !updatedRows || updatedRows.length === 0) {
      if (error) {
        console.error(`Gagal memperbarui progres ${namaTim}:`, error);
      } else {
        console.error(`Update progres ${namaTim} tidak mengembalikan baris permintaan.`);
      }
      showToast('Perubahan progres ditolak atau tidak tersimpan. Silakan coba lagi.', 'error');
      return;
    }

    const { error: logError } = await db.from('tracking_logs').insert([{
      permintaan_id: id,
      tahap_nama: tahapNama,
      keterangan: statusFinal,
      catatan: statusFinal,
      updated_by: currentUser.id
    }]);

    if (logError) {
      console.error(`Progres ${namaTim} tersimpan, tetapi tracking log gagal disimpan:`, logError);
      showToast('Progres tersimpan, tetapi riwayat belum berhasil dicatat. Hubungi administrator.', 'error');
    }

    const notificationSent = await kirimNotifikasiEmail(id, statusFinal, item.pic_saat_ini, statusFinal);
    if (!notificationSent) {
      showToast('Progres tersimpan, tetapi notifikasi email gagal dikirim.', 'error');
    } else if (!logError) {
      showToast(`Progres ${namaTim} berhasil diperbarui.`);
    }

    await muatDataPermintaan();
  } finally {
    processingPermintaan.delete(lockKey);
  }
}

// 7. Logout
document.getElementById('btnLogout').addEventListener('click', async () => {
  const { error } = await db.auth.signOut();
  if (error) {
    console.error('Gagal mengakhiri sesi pengguna:', error);
    alert('Keluar gagal. Silakan coba lagi.');
    return;
  }
  window.location.href = 'login.html';
});

initDashboard();
})();
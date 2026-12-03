// Konfigurasi EmailJS
const EMAILJS_PUBLIC_KEY = 'doBRX2mGH7z8QEMgU';
const EMAILJS_SERVICE_ID = 'service_uxzwes8';
const EMAILJS_TEMPLATE_ID = 'template_7w55p9h';

emailjs.init(EMAILJS_PUBLIC_KEY);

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

  const emailTujuan = docInfo?.profiles?.email;
  if (!emailTujuan) return true;

  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      to_email: emailTujuan,
      no_dokumen: String(docInfo.no_dokumen || '').trim(),
      judul: String(docInfo.judul_permintaan || '').trim(),
      status_baru: String(statusBaru || '').trim(),
      pic_baru: String(picBaru || '').trim(),
      catatan: String(catatan || '-').trim()
    });
    console.log('Notifikasi email terkirim ke:', emailTujuan);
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

function hitungSelisihHari(item) {
  return Math.floor((new Date() - new Date(item.updated_at)) / (1000 * 60 * 60 * 24));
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

function getPermintaanTerfilter() {
  const kataKunci = document.getElementById('searchPermintaan').value.trim().toLocaleLowerCase('id');
  const statusFilter = document.getElementById('filterStatus').value;
  const unitFilter = document.getElementById('filterUnitKerja').value;
  return permintaanData.filter((item) => {
    const cocokTeks = [
      item.no_dokumen,
      item.unit_kerja,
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
      || (currentProfile?.role === 'kabag' && [2, 3].includes(tahap))
      || (currentProfile?.role === 'hps' && tahap === 4)
      || (currentProfile?.role === 'pengadaan' && tahap === 5)
      || (currentProfile?.role === 'user' && tahap === 1 && item.is_revisi);

    return cocokTeks && cocokStatus && cocokAksiSaya
      && (!unitFilter || String(item.unit_kerja || '').toLocaleLowerCase('id') === unitFilter.toLocaleLowerCase('id'));
  });
}

function terapkanFilterPermintaan() {
  renderTabelPermintaan(getPermintaanTerfilter());
}

document.getElementById('searchPermintaan').addEventListener('input', terapkanFilterPermintaan);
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
    return;
  }

  currentProfile = profil;
  document.getElementById('infoUser').textContent = `${profil.nama_lengkap} (${profil.role.toUpperCase()})`;

  const roleHeading = {
    kabag: {
      title: 'Dashboard Kepala Bagian',
      subtitle: 'Terima pengajuan, siapkan KAK dan spek teknis, lalu teruskan ke Tim HPS.'
    },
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
  const { data, error } = await db
    .from('permintaan_barang')
    .select('id,no_dokumen,unit_kerja,judul_permintaan,deskripsi_barang,file_kak_url,tahap_kode,created_at,updated_at,status_saat_ini,pic_saat_ini,is_revisi')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Gagal memuat permintaan barang:', error);
    permintaanData = [];
    perbaruiRingkasan(permintaanData);
    tbody.innerHTML = '<tr><td colspan="4" class="table-error">Data permintaan gagal dimuat. Silakan coba lagi.</td></tr>';
    return;
  }

  permintaanData = data || [];
  isiFilterUnitKerja(document.getElementById('filterUnitKerja'), permintaanData);
  perbaruiRingkasan(permintaanData);
  terapkanFilterPermintaan();
}

function isiFilterUnitKerja(select, data) {
  const selectedUnit = select.value;
  const unitsByKey = new Map();
  data.forEach((item) => {
    const unit = String(item.unit_kerja || '').trim();
    const key = unit.toLocaleLowerCase('id');
    if (unit && !unitsByKey.has(key)) unitsByKey.set(key, unit);
  });
  const units = Array.from(unitsByKey.values())
    .sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }));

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
      'Tanggal Pengajuan': date.toLocaleDateString('id-ID'),
      'Update Terakhir': Number.isNaN(updatedAt.getTime()) ? '-' : updatedAt.toLocaleString('id-ID'),
      'No. Surat': item.no_dokumen || '-',
      'Kebun / Unit': item.unit_kerja || '-',
      'Nama Permintaan Barang': item.judul_permintaan || '-',
      Deskripsi: item.deskripsi_barang || '-',
      'PIC Saat Ini': item.pic_saat_ini || '-',
      'Status Terkini': item.status_saat_ini || '-',
      Realisasi: getTahapKode(item) === 6 ? 'Sudah Selesai' : 'Belum Selesai'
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

  tbody.innerHTML = '';
  data.forEach((item) => {
    const selisihHari = hitungSelisihHari(item);
    let badgeSla = '';

    const tahap = getTahapKode(item);
    if (tahap === 4) {
      if (selisihHari > 3) {
        badgeSla = `<br><span class="tag-stuck">Lewat target 3 hari (${selisihHari} hari)</span>`;
      } else {
        badgeSla = `<br><span class="tag-target">Target 3 hari (Hari ke-${selisihHari + 1})</span>`;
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
    const kelasStatus = statusClass(tahap, item.is_revisi);

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <strong class="table-doc-number">${escapeHtml(item.no_dokumen)}</strong>
        <div class="table-unit">${escapeHtml(item.unit_kerja || '-')}</div>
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
    tbody.appendChild(tr);
  });
}

function statusClass(tahap, isRevisi) {
  if (tahap === 1 && isRevisi) return 'tag-revisi';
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
  const actionGroup = (buttons) => `<div class="action-buttons">${buttons}</div>`;

  // Tahap 1: Revisi kembali ke User / PIC Unit
  if (role === 'user' && tahap === 1 && item.is_revisi) {
    return actionGroup(actionButton('resubmit', 'btn-green', 'Perbaiki & Kirim Ulang ke Kabag'));
  }

  // Tahap 2: Kepala Bagian menerima atau mengembalikan pengajuan
  if (role === 'kabag' && tahap === 2) {
    return actionGroup(`
      ${actionButton('accept-kabag', 'btn-green', 'Terima & Proses')}
      ${actionButton('reject-kabag', 'btn-danger', 'Tolak / Kembalikan')}
    `);
  }

  // Tahap 3: Kepala Bagian menyelesaikan KAK dan spek teknis
  if (role === 'kabag' && tahap === 3) {
    return actionGroup(actionButton('complete-kak', 'btn-green', 'Selesai KAK & Kirim ke HPS'));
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
    return '<span class="table-waiting">Diproses Tim Pengadaan</span>';
  }

  if (tahap === 6) {
    return `<span class="table-complete">Selesai</span>`;
  }

  return `<span class="table-waiting">Menunggu ${escapeHtml(item.pic_saat_ini)}</span>`;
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

  const statusMatch = String(item.status_saat_ini || '').match(/^Dikembalikan\s+(?:Kabag|HPS)\s*:\s*(.*)$/i);
  const alasan = statusMatch?.[1]?.trim() || 'Alasan penolakan tidak tersedia.';

  document.getElementById('noDokumen').value = item.no_dokumen || '';
  document.getElementById('unitKerja').value = item.unit_kerja || '';
  document.getElementById('judulPermintaan').value = item.judul_permintaan || '';
  document.getElementById('deskripsiBarang').value = item.deskripsi_barang || '';
  document.getElementById('catatanAwal').value = previousNotes?.[0]?.catatan || '';
  document.getElementById('fileKak').value = '';

  document.getElementById('revisionDocumentNumber').textContent = item.no_dokumen || '-';
  document.getElementById('revisionReason').textContent = alasan;
  document.getElementById('revisionModeBanner').style.display = 'block';
  submitButton.textContent = 'Simpan Perbaikan & Kirim Ulang ke Kabag';
  submitButton.disabled = false;
  document.getElementById('formPengajuan').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function keluarModeRevisi() {
  editingRevisionId = null;
  document.getElementById('formPengajuan').reset();
  document.getElementById('revisionModeBanner').style.display = 'none';
  document.getElementById('btnKirimPengajuan').textContent = 'Kirim ke Kabag Tanaman';
  document.getElementById('btnKirimPengajuan').disabled = false;
}

document.getElementById('btnCancelRevision').addEventListener('click', keluarModeRevisi);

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
    case 'resubmit':
      await mulaiModeRevisi(item);
      break;
    case 'accept-kabag':
      window.prosesTahap(item.id, 3, 'Diterima Kabag (Pembuatan KAK & Spek Teknis)', 'Kabag Tanaman', 'Kabag Tanaman', 'Pengajuan diterima untuk pembuatan KAK dan spek teknis', false, {
        successMessage: 'Pengajuan berhasil diterima dan masuk proses pembuatan KAK.'
      });
      break;
    case 'reject-kabag':
      window.prosesTahap(item.id, 1, 'Dikembalikan Kabag: ', item.unit_kerja || 'PIC Unit', 'Kabag Tanaman', 'Pengajuan ditolak dan dikembalikan kepada unit', true, {
        requiredReason: true,
        maxReasonLength: 250,
        statusPrefix: 'Dikembalikan Kabag: ',
        confirmMessage: 'Yakin ingin mengembalikan dokumen ini ke unit untuk revisi?',
        successMessage: 'Dokumen berhasil dikembalikan untuk revisi.'
      });
      break;
    case 'complete-kak':
      window.prosesTahap(item.id, 4, 'KAK & Spek Teknis selesai, diteruskan ke Bagian HPS', 'Bagian HPS', 'Kabag Tanaman', 'KAK dan spek teknis telah selesai dan diteruskan ke Bagian HPS', false, {
        successMessage: 'KAK berhasil diselesaikan dan diteruskan ke Tim HPS.'
      });
      break;
    case 'update-hps':
      window.updateProgres(item.id, 'hps');
      break;
    case 'forward-procurement':
      window.prosesTahap(item.id, 5, 'Verifikasi harga HPS selesai, diteruskan ke Tim Pengadaan', 'Tim Pengadaan', 'Bagian HPS', 'Verifikasi harga HPS selesai dan dokumen diteruskan ke Tim Pengadaan', false, {
        successMessage: 'Dokumen berhasil diteruskan ke Tim Pengadaan.'
      });
      break;
    case 'revise-spec':
      window.prosesTahap(item.id, 1, 'Dikembalikan HPS: ', item.unit_kerja || 'PIC Unit', 'Bagian HPS', 'Dokumen dikembalikan agar spesifikasi teknis diperbaiki', true, {
        requiredReason: true,
        maxReasonLength: 250,
        statusPrefix: 'Dikembalikan HPS: ',
        confirmMessage: 'Yakin ingin mengembalikan spesifikasi ini ke unit untuk revisi?',
        successMessage: 'Dokumen berhasil dikembalikan ke unit untuk revisi.'
      });
      break;
    case 'update-procurement':
      window.updateProgres(item.id, 'pengadaan');
      break;
    case 'complete':
      window.prosesTahap(item.id, 6, 'Selesai - Barang telah diterima di lokasi / PIC Unit', 'Selesai', currentProfile.nama_lengkap, 'Proses pengadaan selesai dan barang telah diterima oleh unit pengaju', false, {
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
  const btn = document.getElementById('btnKirimPengajuan');
  const noDok = document.getElementById('noDokumen').value.trim();
  const unitKerja = document.getElementById('unitKerja').value.trim();
  const judul = document.getElementById('judulPermintaan').value.trim();
  const deskripsi = document.getElementById('deskripsiBarang').value.trim();
  const catatan = document.getElementById('catatanAwal').value.trim();
  const fileInput = document.getElementById('fileKak');

  if (
    !noDok || noDok.length > 50
    || !unitKerja || unitKerja.length > 100
    || !judul || judul.length > 150
    || !deskripsi || deskripsi.length > 1000
    || catatan.length > 500
  ) {
    showToast('Periksa kembali isian. Batas karakter: nomor 50, unit 100, nama barang 150, deskripsi 1.000, catatan 500.', 'error');
    return;
  }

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

  if (isRevision && !revisionItem) {
    showToast('Data revisi tidak ditemukan. Muat ulang halaman dan coba lagi.', 'error');
    btn.textContent = 'Simpan Perbaikan & Kirim Ulang ke Kabag';
    btn.disabled = false;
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
        ? 'Simpan Perbaikan & Kirim Ulang ke Kabag'
        : 'Kirim ke Kabag Tanaman';
      btn.disabled = false;
      return;
    }

    const { data: publicData } = db.storage
      .from('dokumen-pengadaan')
      .getPublicUrl(fileName);

    fileUrl = publicData.publicUrl;
  }

  if (isRevision) {
    const statusBaru = 'Perbaikan dikirim ulang ke Kabag Tanaman untuk KAK & Spek Teknis';
    const { data: updatedRevision, error: updateError } = await db
      .from('permintaan_barang')
      .update({
        no_dokumen: noDok,
        unit_kerja: unitKerja,
        judul_permintaan: judul,
        deskripsi_barang: deskripsi,
        file_kak_url: fileUrl,
        tahap_kode: 2,
        is_revisi: false,
        status_saat_ini: statusBaru,
        pic_saat_ini: 'Kabag Tanaman',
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
      btn.textContent = 'Simpan Perbaikan & Kirim Ulang ke Kabag';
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
      'Kabag Tanaman',
      catatan || deskripsi
    );
    if (!notificationSent) {
      showToast('Perbaikan tersimpan, tetapi notifikasi email gagal dikirim.', 'error');
    } else if (!logError) {
      showToast('Perbaikan berhasil disimpan dan dikirim ulang ke Kabag Tanaman.');
    }

    keluarModeRevisi();
    await muatDataPermintaan();
    return;
  }

  // Permintaan baru masuk ke tahap penerimaan Kabag Tanaman.
  const { data: newDoc, error: insertError } = await db
    .from('permintaan_barang')
    .insert([{
      no_dokumen: noDok,
      unit_kerja: unitKerja,
      judul_permintaan: judul,
      deskripsi_barang: deskripsi,
      pemohon_id: currentUser.id,
      file_kak_url: fileUrl,
      tahap_kode: 2,
      status_saat_ini: 'Telah dikirim ke Kabag Tanaman untuk dibuatkan KAK & Spek Teknis',
      pic_saat_ini: 'Kabag Tanaman',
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
    btn.textContent = 'Kirim ke Kabag Tanaman';
    btn.disabled = false;
    return;
  }

  const { error: logError } = await db.from('tracking_logs').insert([{
    permintaan_id: newDoc.id,
    tahap_nama: `PIC Unit (${unitKerja})`,
    keterangan: 'Permintaan barang dikirim ke Kabag Tanaman untuk dibuatkan KAK dan spek teknis',
    catatan: catatan || deskripsi,
    updated_by: currentUser.id
  }]);

  if (logError) {
    console.error('Pengajuan tersimpan, tetapi tracking log gagal disimpan:', logError);
    showToast('Pengajuan tersimpan, tetapi riwayat belum berhasil dicatat. Hubungi administrator.', 'error');
  } else {
    showToast(`Pengajuan No. ${noDok} (${unitKerja}) berhasil dikirim ke Kabag Tanaman.`);
  }

  document.getElementById('formPengajuan').reset();
  btn.textContent = 'Kirim ke Kabag Tanaman';
  btn.disabled = false;
  await muatDataPermintaan();
});

// 5. Fungsi Update Tahap Umum
window.prosesTahap = async function(id, tahapBaru, statusBaru, picBaru, tahapNamaLog, keteranganLog, isRevisi, reasonOptions = {}) {
  if (tahapBaru === 6 && currentProfile?.role !== 'pengadaan') {
    showToast('Hanya Tim Pengadaan yang dapat menandai barang telah diterima.', 'error');
    return;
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
};

// 6. Catatan progres berulang untuk HPS dan Tim Pengadaan.
window.updateProgres = async function(id, tim) {
  const lockKey = String(id);
  if (processingPermintaan.has(lockKey)) return;
  processingPermintaan.add(lockKey);

  try {
    const item = permintaanData.find((row) => String(row.id) === String(id));
    const tahap = item ? getTahapKode(item) : 0;
    const expectedStage = tim === 'hps' ? 4 : 5;
    if (!item || tahap !== expectedStage) {
      showToast('Tahap permintaan sudah berubah. Muat ulang data sebelum memperbarui progres.', 'error');
      return;
    }

    const namaTim = tim === 'hps' ? 'HPS' : 'Pengadaan';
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
      tahap_nama: `Tim ${namaTim}`,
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
};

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
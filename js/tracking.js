(() => {
const formTracking = document.getElementById('formTracking');
const inputNoDok = document.getElementById('inputNoDok');
const hasilTracking = document.getElementById('hasilTracking');
const pesanError = document.getElementById('pesanError');
const timelineList = document.getElementById('timelineList');
const publicDocumentsBody = document.getElementById('publicDocumentsBody');
const publicDocumentCount = document.getElementById('publicDocumentCount');
const processGuide = document.getElementById('processGuide');
const filterPublicUnit = document.getElementById('filterPublicUnit');

function getDaftarPo(item) {
  let daftar = item?.daftar_po;
  if (typeof daftar === 'string') {
    try { daftar = JSON.parse(daftar); } catch { daftar = null; }
  }
  if (Array.isArray(daftar) && daftar.length) {
    return daftar.filter((po) => po && typeof po === 'object' && !Array.isArray(po) && typeof po.nomor_po === 'string' && po.nomor_po.trim() && po.nomor_po.trim() !== '-');
  }
  const nomor = typeof item?.nomor_po === 'string' ? item.nomor_po.trim() : '';
  return nomor && nomor !== '-' ? [{ nomor_po: nomor, tanggal_po: item.tanggal_po || '', status: getTahapKode(item) === 7 ? 'dibatalkan' : 'aktif', alasan_batal: null }] : [];
}
function nomorPoAktif(item) {
  return getDaftarPo(item).filter((po) => po.status === 'aktif').map((po) => po.nomor_po).join(', ');
}
function renderDaftarPo(container, item) {
  container.replaceChildren();
  container.classList.add('po-detail-list');
  getDaftarPo(item).forEach((po) => {
    const row = document.createElement('span');
    row.className = 'po-detail-item';
    const name = document.createElement('strong');
    name.textContent = po.nomor_po || '-';
    const badge = document.createElement('span');
    badge.className = `po-status ${po.status === 'aktif' ? 'po-status-active' : 'po-status-cancelled'}`;
    badge.textContent = po.status === 'aktif' ? 'Aktif' : 'Dibatalkan';
    row.append(name, badge);
    if (po.tanggal_po || po.alasan_batal) {
      const details = document.createElement('span');
      details.textContent = [po.tanggal_po, po.alasan_batal ? `Alasan: ${po.alasan_batal}` : ''].filter(Boolean).join(' · ');
      row.appendChild(details);
    }
    container.appendChild(row);
  });
}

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
  ['Selesai (Barang Diterima Unit)', 6],
  ['Selesai (PO / Kontrak Terbit)', 6],
  ['PO Dibatalkan', 7]
]);

let publicDocuments = [];
let activeDetailRequestId = 0;
const rejectionReasonById = new Map();
const hpsStartTimeById = new Map();

function getTahapKode(doc) {
  return legacyStageByStatus.get(doc.status_saat_ini) ?? Number(doc.tahap_kode);
}

function getStepperStage(tahapKode) {
  if (tahapKode <= 1) return 1;
  if (tahapKode <= 3) return 2;
  if (tahapKode === 4) return 3;
  return 4;
}

function tampilkanError(teks) {
  pesanError.textContent = teks;
  pesanError.style.display = 'block';
}

function buatCell(teks, className = '') {
  const cell = document.createElement('td');
  if (className) cell.className = className;
  cell.textContent = teks;
  return cell;
}

// Standarisasi kategori warna status:
// - status-selesai (Hijau): selesai / PO atau Kontrak terbit
// - status-ditolak (Merah): ditolak / dikembalikan untuk revisi
// - status-po-batal (Oranye): PO dibatalkan oleh Tim Pengadaan
// - status-proses  (Kuning): seluruh status berjalan / menunggu verifikasi
function statusClass(tahapKode) {
  if (tahapKode === 1) return 'status-ditolak';
  if (tahapKode === 6) return 'status-selesai';
  if (tahapKode === 7) return 'status-po-batal';
  return 'status-proses';
}

function formatTanggalSingkat(value) {
  if (!value) return '';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(value))
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

// Tentukan indikator arsip tahapan berdasarkan progres tahapan tanpa mengambil kolom lampiran dari database
function buatIndikatorArsipTahap(tahapKode, nomorPo) {
  const stages = [];
  if (tahapKode >= 1) stages.push('Unit');
  if (tahapKode >= 4) stages.push('Kabag');
  if (tahapKode >= 5) stages.push('HPS');
  if (tahapKode >= 6 || Boolean(String(nomorPo || '').trim())) stages.push('Pengadaan');
  return {
    hasAny: stages.length > 0,
    stages
  };
}

function logMemilikiArsipTahap(log) {
  const tahapNama = String(log?.tahap_nama || '');
  const ket = String(log?.keterangan || '');
  if (/^PIC Unit\b/i.test(tahapNama)) return true;
  if (/(?:diteruskan|dikirim(?: ulang)?) ke (?:bagian |tim )?hps|disetujui kabag.*hps/i.test(ket)) return true;
  if (/diteruskan ke tim pengadaan/i.test(ket)) return true;
  if (/po\s*\/\s*kontrak terbit/i.test(ket)) return true;
  return false;
}

const KABAG_LABEL_BY_TUJUAN = {
  kabag_tanaman: 'Kabag Tanaman',
  kabag_traksi: 'Kabag Traksi',
  kabag_sdm: 'Kabag SDM',
  kabag_central: 'Kabag Central',
  kabag_pabrik: 'Kabag Region Pabrik',
  kabag_distrik: 'Kabag Distrik',
  kabag_teknik: 'Kabag Teknik',
  kabag_mekanisasi: 'Kabag Mekanisasi'
};

function labelKabag(kode) {
  return KABAG_LABEL_BY_TUJUAN[kode] || '';
}

function alasanDariStatus(doc) {
  const match = String(doc.status_saat_ini || '').match(/^Dikembalikan\s+(?:Kabag(?:\s+[^:]+)?|HPS)\s*:\s*([\s\S]*)$/i);
  return match?.[1]?.trim() || '';
}

function alasanPenolakan(doc) {
  return alasanDariStatus(doc) || rejectionReasonById.get(String(doc.id)) || '';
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

async function muatWaktuMasukHps(dokumen) {
  hpsStartTimeById.clear();
  const hpsIds = dokumen
    .filter((doc) => getTahapKode(doc) === 4)
    .map((doc) => doc.id);

  if (hpsIds.length === 0) return;

  const logsByPermintaan = new Map();
  for (let start = 0; start < hpsIds.length; start += 100) {
    const batch = hpsIds.slice(start, start + 100);
    const { data, error } = await db
      .from('tracking_logs')
      .select('permintaan_id,created_at,tahap_nama,keterangan')
      .in('permintaan_id', batch)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Gagal memuat waktu masuk HPS untuk dashboard umum:', error);
      continue;
    }

    (data || []).forEach((log) => {
      const id = String(log.permintaan_id);
      if (!logsByPermintaan.has(id)) logsByPermintaan.set(id, []);
      logsByPermintaan.get(id).push(log);
    });
  }

  logsByPermintaan.forEach((logs, id) => {
    const waktuMasuk = ekstrakWaktuMasukHps(logs);
    if (waktuMasuk) hpsStartTimeById.set(id, waktuMasuk);
  });
}

function buatBadgeSla(doc) {
  const tahapKode = getTahapKode(doc);
  if (tahapKode !== 4) return null;

  const waktuAcuan = hpsStartTimeById.get(String(doc.id)) || doc.updated_at;
  const selisihHari = Math.floor((Date.now() - new Date(waktuAcuan).getTime()) / (1000 * 60 * 60 * 24));
  if (!Number.isFinite(selisihHari)) return null;

  const badge = document.createElement('span');
  badge.className = selisihHari > 3 ? 'tag-stuck' : 'tag-target';
  badge.textContent = selisihHari > 3
    ? `Lewat SLA 3 hari (${selisihHari} hari)`
    : `SLA 3 hari (Hari ke-${Math.max(0, selisihHari) + 1})`;
  return badge;
}

async function muatAlasanPenolakan(dokumen) {
  const rejectedIds = dokumen
    .filter((doc) => getTahapKode(doc) === 1)
    .map((doc) => doc.id);

  for (let start = 0; start < rejectedIds.length; start += 100) {
    const batch = rejectedIds.slice(start, start + 100);
    const { data, error } = await db
      .from('tracking_logs')
      .select('permintaan_id,created_at,catatan')
      .in('permintaan_id', batch)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Gagal memuat alasan revisi untuk dashboard umum:', error);
      continue;
    }

    (data || []).forEach((log) => {
      const id = String(log.permintaan_id);
      if (!rejectionReasonById.has(id)) {
        rejectionReasonById.set(id, String(log.catatan || '').trim());
      }
    });
  }
}

async function muatDashboardUmum() {
  if (!db) {
    publicDocumentsBody.replaceChildren();
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.className = 'table-error';
    cell.textContent = 'Layanan sistem tidak dapat dimuat. Periksa koneksi internet lalu muat ulang halaman.';
    row.appendChild(cell);
    publicDocumentsBody.appendChild(row);
    publicDocumentCount.textContent = 'Data tidak tersedia';
    return;
  }

  const pageSize = 500;
  const semuaDokumen = [];
  let start = 0;

  try {
    while (true) {
      const { data, error } = await db
        .from('permintaan_barang')
        .select('id,no_dokumen,judul_permintaan,unit_kerja,kabag_tujuan,deskripsi_barang,status_saat_ini,pic_saat_ini,tahap_kode,updated_at,is_revisi,nomor_po,tanggal_po,daftar_po')
        .order('updated_at', { ascending: false })
        .order('id', { ascending: false })
        .range(start, start + pageSize - 1);

      if (error) {
        console.error('Gagal memuat daftar dashboard umum:', error);
        publicDocumentsBody.replaceChildren();
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 5;
        cell.className = 'table-error';
        cell.textContent = 'Daftar permintaan gagal dimuat. Silakan coba lagi.';
        row.appendChild(cell);
        publicDocumentsBody.appendChild(row);
        publicDocumentCount.textContent = 'Data tidak tersedia';
        return;
      }

      const page = (data || []).map((rawDoc) => {
        const tahapKode = legacyStageByStatus.get(rawDoc.status_saat_ini) ?? Number(rawDoc.tahap_kode);
        return {
          id: rawDoc.id,
          no_dokumen: rawDoc.no_dokumen,
          judul_permintaan: rawDoc.judul_permintaan,
          unit_kerja: rawDoc.unit_kerja,
          kabag_tujuan: rawDoc.kabag_tujuan,
          deskripsi_barang: rawDoc.deskripsi_barang,
          status_saat_ini: rawDoc.status_saat_ini,
          pic_saat_ini: rawDoc.pic_saat_ini,
          tahap_kode: rawDoc.tahap_kode,
          updated_at: rawDoc.updated_at,
          is_revisi: rawDoc.is_revisi,
          nomor_po: rawDoc.nomor_po,
          tanggal_po: rawDoc.tanggal_po,
          daftar_po: rawDoc.daftar_po,
          arsipPublik: buatIndikatorArsipTahap(tahapKode, rawDoc.nomor_po)
        };
      });
      semuaDokumen.push(...page);
      if (page.length < pageSize) break;
      start += pageSize;
    }

    const latestByDocument = new Map();
    semuaDokumen.forEach((doc) => {
      const documentNumber = String(doc.no_dokumen || '').trim();
      const key = documentNumber
        ? documentNumber.toLocaleUpperCase('id')
        : `id:${doc.id}`;
      if (!latestByDocument.has(key)) latestByDocument.set(key, doc);
    });

    publicDocuments = Array.from(latestByDocument.values());
    isiFilterUnitKerja();
    await Promise.all([
      muatAlasanPenolakan(publicDocuments),
      muatWaktuMasukHps(publicDocuments)
    ]);
    renderDashboardUmum();
  } catch (err) {
    console.error('Terjadi gangguan jaringan saat memuat dashboard umum:', err);
    publicDocumentsBody.replaceChildren();
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.className = 'table-error';
    cell.textContent = 'Gagal terhubung ke layanan data. Periksa koneksi internet lalu muat ulang halaman.';
    row.appendChild(cell);
    publicDocumentsBody.appendChild(row);
    publicDocumentCount.textContent = 'Data tidak tersedia';
  }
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

function isiFilterUnitKerja() {
  const selectedUnit = filterPublicUnit.value;
  const unitsByKey = new Map();
  DAFTAR_KEBUN_UNIT.forEach((unit) => {
    unitsByKey.set(unit.toLocaleLowerCase('id'), unit);
  });

  const extraUnits = [];
  publicDocuments.forEach((doc) => {
    const unit = String(doc.unit_kerja || '').trim();
    const key = unit.toLocaleLowerCase('id');
    if (unit && !unitsByKey.has(key)) {
      unitsByKey.set(key, unit);
      extraUnits.push(unit);
    }
  });
  extraUnits.sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }));

  const units = [...DAFTAR_KEBUN_UNIT, ...extraUnits];
  filterPublicUnit.replaceChildren(new Option('Semua Kebun / Unit', ''));
  units.forEach((unit) => filterPublicUnit.add(new Option(unit, unit)));
  const matchingUnit = units.find((unit) => unit.toLocaleLowerCase('id') === selectedUnit.toLocaleLowerCase('id'));
  if (matchingUnit) filterPublicUnit.value = matchingUnit;
}

let searchDebounceTimer = null;

function renderDashboardUmum() {
  if (searchDebounceTimer !== null) {
    window.clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
  }
  hasilTracking.style.display = 'none';
  processGuide.style.display = 'block';
  pesanError.style.display = 'none';

  const keyword = inputNoDok.value.trim().toLocaleLowerCase('id');
  const unitFilter = filterPublicUnit.value;
  if (keyword.length > 150) {
    tampilkanError('Pencarian maksimal 150 karakter.');
    return;
  }

  const filteredDocuments = publicDocuments.filter((doc) => [
    doc.no_dokumen,
    doc.nomor_po,
    doc.judul_permintaan,
    doc.unit_kerja,
    labelKabag(doc.kabag_tujuan)
  ].some((value) => String(value || '').toLocaleLowerCase('id').includes(keyword))
    && (!unitFilter || String(doc.unit_kerja || '').toLocaleLowerCase('id') === unitFilter.toLocaleLowerCase('id')));

  publicDocumentsBody.replaceChildren();
  publicDocumentCount.textContent = `${filteredDocuments.length} dari ${publicDocuments.length} Nomor PR`;

  if (filteredDocuments.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.className = 'table-empty';
    cell.textContent = publicDocuments.length
      ? 'Tidak ada Nomor PR yang sesuai dengan pencarian.'
      : 'Belum ada permintaan barang.';
    row.appendChild(cell);
    publicDocumentsBody.appendChild(row);
    return;
  }

  const fragment = document.createDocumentFragment();
  filteredDocuments.forEach((doc) => {
    const tahapKode = getTahapKode(doc);
    const row = document.createElement('tr');
    row.className = 'public-doc-row';
    row.dataset.documentId = String(doc.id);

    const prCell = buatCell(doc.no_dokumen || '-', 'public-doc-number');
    const poLabel = nomorPoAktif(doc) || (tahapKode === 7 ? 'PO Dibatalkan' : '');
    if (poLabel) {
      const poSpan = document.createElement('span');
      poSpan.className = 'table-po-badge';
      poSpan.textContent = `PO/Kontrak: ${poLabel}`;
      prCell.appendChild(document.createElement('br'));
      prCell.appendChild(poSpan);
    }
    row.appendChild(prCell);

    const barangCell = document.createElement('td');
    const judulSpan = document.createElement('span');
    judulSpan.textContent = doc.judul_permintaan || '-';
    barangCell.appendChild(judulSpan);
    if (doc.arsipPublik?.hasAny) {
      const arsipNote = document.createElement('span');
      arsipNote.className = 'public-current-pic';
      arsipNote.textContent = 'Dokumen: Terlampir / Terarsip (Akses Internal)';
      barangCell.appendChild(arsipNote);
    }
    row.appendChild(barangCell);

    const unitCell = document.createElement('td');
    const unitText = document.createElement('span');
    unitText.textContent = doc.unit_kerja || '-';
    unitCell.appendChild(unitText);
    const namaKabag = labelKabag(doc.kabag_tujuan);
    if (namaKabag) {
      const tujuanSpan = document.createElement('span');
      tujuanSpan.className = 'public-current-pic';
      tujuanSpan.textContent = `Tujuan: ${namaKabag}`;
      unitCell.appendChild(tujuanSpan);
    }
    row.appendChild(unitCell);

    const statusCell = document.createElement('td');
    const statusBadge = document.createElement('span');
    statusBadge.className = `tag-status public-current-update ${statusClass(tahapKode)}`;
    statusBadge.textContent = doc.status_saat_ini || 'Status belum tersedia';
    const updateLabel = document.createElement('span');
    updateLabel.className = 'public-update-label';
    updateLabel.textContent = 'Update terakhir';
    statusCell.appendChild(updateLabel);
    statusCell.appendChild(statusBadge);

    if (doc.pic_saat_ini) {
      const posisi = document.createElement('span');
      posisi.className = 'public-current-pic';
      posisi.textContent = `Diproses oleh: ${doc.pic_saat_ini}`;
      statusCell.appendChild(posisi);
    }

    if (tahapKode === 1) {
      const reason = alasanPenolakan(doc);
      if (reason) {
        const reasonElement = document.createElement('span');
        reasonElement.className = 'table-rejection-reason';
        reasonElement.textContent = `Alasan: ${reason}`;
        statusCell.appendChild(reasonElement);
      }
    }

    const slaBadge = buatBadgeSla(doc);
    if (slaBadge) statusCell.appendChild(slaBadge);
    row.appendChild(statusCell);

    const actionCell = document.createElement('td');
    const detailButton = document.createElement('button');
    detailButton.type = 'button';
    detailButton.className = 'btn-sm btn-blue';
    detailButton.textContent = 'Lihat Detail';
    actionCell.appendChild(detailButton);
    row.appendChild(actionCell);
    fragment.appendChild(row);
  });
  publicDocumentsBody.replaceChildren(fragment);
}

formTracking.addEventListener('submit', (event) => {
  event.preventDefault();
  renderDashboardUmum();
});

inputNoDok.addEventListener('input', () => {
  if (searchDebounceTimer !== null) window.clearTimeout(searchDebounceTimer);
  searchDebounceTimer = window.setTimeout(() => {
    searchDebounceTimer = null;
    renderDashboardUmum();
  }, 180);
});
filterPublicUnit.addEventListener('change', renderDashboardUmum);

publicDocumentsBody.addEventListener('click', async (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const row = target?.closest('tr[data-document-id]');
  if (!row) return;

  const doc = publicDocuments.find((item) => String(item.id) === row.dataset.documentId);
  if (!doc) {
    tampilkanError('Nomor PR tidak ditemukan. Muat ulang halaman dan coba lagi.');
    return;
  }

  await tampilkanDetail(doc);
});

async function tampilkanDetail(doc) {
  const requestId = ++activeDetailRequestId;
  let logs = [];

  try {
    const { data, error } = await db
      .from('tracking_logs')
      .select('created_at,tahap_nama,keterangan,catatan')
      .eq('permintaan_id', doc.id)
      .order('created_at', { ascending: false });

    if (requestId !== activeDetailRequestId) return;

    if (error) {
      console.error('Gagal memuat riwayat tracking:', error);
      tampilkanError('Riwayat pengajuan gagal dimuat. Silakan coba lagi.');
      return;
    }
    logs = data || [];
  } catch (err) {
    if (requestId !== activeDetailRequestId) return;
    console.error('Terjadi gangguan jaringan saat memuat riwayat tracking:', err);
    tampilkanError('Gagal terhubung ke server. Periksa koneksi internet lalu coba lagi.');
    return;
  }

  const tahapKode = getTahapKode(doc);
  const namaKabagDetail = labelKabag(doc.kabag_tujuan);
  pesanError.style.display = 'none';
  document.getElementById('outNoDok').textContent = doc.no_dokumen || '-';
  document.getElementById('outUnit').textContent = doc.unit_kerja || 'Unit Kerja';
  document.getElementById('outKabagTujuan').textContent = namaKabagDetail || '-';
  document.getElementById('outJudul').textContent = doc.judul_permintaan || '-';

  const nomorPoClean = nomorPoAktif(doc);
  const outPoPill = document.getElementById('outPoPill');
  const outNomorPo = document.getElementById('outNomorPo');
  const outPoDetail = document.getElementById('outPoDetail');
  if (nomorPoClean) {
    const tglPo = doc.tanggal_po ? formatTanggalSingkat(doc.tanggal_po) : '';
    if (outNomorPo) outNomorPo.textContent = tglPo ? `${nomorPoClean} (${tglPo})` : nomorPoClean;
    if (outPoPill) outPoPill.hidden = false;
    if (outPoDetail) {
      // Untuk PO Dibatalkan, label menjelaskan bahwa nomor PO ini sudah dibatalkan
      const labelPo = tahapKode === 7
        ? `Nomor PO / Kontrak (Dibatalkan): ${nomorPoClean}${tglPo ? ` · Tanggal PO: ${tglPo}` : ''}`
        : `Nomor PO / Kontrak Terbit: ${nomorPoClean}${tglPo ? ` · Tanggal PO: ${tglPo}` : ''}`;
      outPoDetail.textContent = labelPo;
    }
  } else {
    if (outPoPill) outPoPill.hidden = true;
    if (outPoDetail) outPoDetail.textContent = '';
  }

  if (outPoDetail) renderDaftarPo(outPoDetail, doc);

  const outDeskripsi = document.getElementById('outDeskripsi');
  outDeskripsi.textContent = doc.deskripsi_barang
    ? `Deskripsi: ${doc.deskripsi_barang}`
    : '';

  // Indikator teks sederhana arsip tanpa mengekspos URL, nama file, atau tombol unduh
  const outArchiveNotice = document.getElementById('outArchiveNotice');
  if (doc.arsipPublik?.hasAny) {
    outArchiveNotice.textContent = `Arsip Dokumen (${doc.arsipPublik.stages.join(', ')}): Terlampir / Terarsip (Akses Internal)`;
    outArchiveNotice.style.display = 'inline-block';
  } else {
    outArchiveNotice.textContent = '';
    outArchiveNotice.style.display = 'none';
  }

  const reason = tahapKode === 1 ? alasanPenolakan(doc) : '';
  const outRejectionReason = document.getElementById('outRejectionReason');
  outRejectionReason.textContent = reason ? `Alasan penolakan: ${reason}` : '';

  const docInfo = document.getElementById('docInfo');
  const hasDocInfo = Boolean(doc.deskripsi_barang || getDaftarPo(doc).length || doc.arsipPublik?.hasAny || reason);
  docInfo.style.display = hasDocInfo ? 'grid' : 'none';

  const outPicEl = document.getElementById('outPic');
  outPicEl.className = `badge-pic ${statusClass(tahapKode)}`;
  outPicEl.textContent =
    `Status: ${doc.status_saat_ini || 'Belum tersedia'} · Posisi: ${doc.pic_saat_ini || 'Belum ditentukan'}`;

  const stuckBadge = document.getElementById('outStuck');
  const waktuMasukHps = tahapKode === 4
    ? (ekstrakWaktuMasukHps(logs) || hpsStartTimeById.get(String(doc.id)) || doc.updated_at)
    : doc.updated_at;
  const selisihHari = Math.floor((Date.now() - new Date(waktuMasukHps).getTime()) / (1000 * 60 * 60 * 24));

  if (tahapKode === 4 && Number.isFinite(selisihHari)) {
    if (selisihHari > 3) {
      stuckBadge.textContent = `Melewati target 3 hari (${selisihHari} hari di HPS)`;
      stuckBadge.className = 'badge-stuck badge-stuck-over';
    } else {
      stuckBadge.textContent = `Target proses HPS: 3 hari (Hari ke-${Math.max(0, selisihHari) + 1})`;
      stuckBadge.className = 'badge-stuck badge-stuck-target';
    }
    stuckBadge.style.display = 'inline-flex';
  } else {
    stuckBadge.style.display = 'none';
  }

  const step2Label = document.querySelector('#step-2 .step-label');
  if (step2Label) {
    step2Label.textContent = namaKabagDetail ? `Verifikasi ${namaKabagDetail}` : 'Verifikasi Kabag';
  }

  const currentStep = getStepperStage(tahapKode);
  for (let i = 1; i <= 4; i++) {
    const stepElement = document.getElementById(`step-${i}`);
    stepElement.classList.remove('done', 'active');

    // tahap 7 (PO Dibatalkan): step 1–3 selesai (✓), step 4 ditampilkan aktif/tertahan
    // karena PO sudah diterbitkan lalu dibatalkan — pengadaan belum tuntas.
    if (tahapKode === 7) {
      if (i < 4) {
        stepElement.classList.add('done');
        stepElement.querySelector('.step-circle').textContent = '✓';
      } else {
        stepElement.classList.add('active');
        stepElement.querySelector('.step-circle').textContent = i;
      }
    } else if (tahapKode >= 6 || i < currentStep) {
      stepElement.classList.add('done');
      stepElement.querySelector('.step-circle').textContent = '✓';
    } else if (i === currentStep) {
      stepElement.classList.add('active');
      stepElement.querySelector('.step-circle').textContent = i;
    } else {
      stepElement.querySelector('.step-circle').textContent = i;
    }
  }

  timelineList.replaceChildren();
  (logs || []).forEach((log) => {
    const waktu = new Date(log.created_at).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const item = document.createElement('li');
    item.className = 'timeline-item';

    const timeElement = document.createElement('div');
    timeElement.className = 'timeline-time';
    timeElement.textContent = `${waktu} | ${log.tahap_nama || ''}`;

    const statusElement = document.createElement('div');
    statusElement.className = 'timeline-status';
    statusElement.textContent = log.keterangan || '';

    item.append(timeElement, statusElement);

    const catatanText = String(log.catatan || '').trim();
    const keteranganText = String(log.keterangan || '').trim();
    if (catatanText && catatanText !== keteranganText) {
      const noteElement = document.createElement('div');
      noteElement.className = 'timeline-note';
      noteElement.textContent = `Catatan: ${catatanText}`;
      item.appendChild(noteElement);
    }

    // Hanya tampilkan indikator teks statis pada tahapan pengarsipan dokumen (tanpa mengambil kolom lampiran/URL)
    if (logMemilikiArsipTahap(log)) {
      const archiveIndicator = document.createElement('div');
      archiveIndicator.className = 'timeline-archive-indicator';
      archiveIndicator.textContent = 'Dokumen tahap ini: Terlampir / Terarsip (Akses Internal)';
      item.appendChild(archiveIndicator);
    }

    timelineList.appendChild(item);
  });

  hasilTracking.style.display = 'block';
  processGuide.style.display = 'none';
  hasilTracking.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

muatDashboardUmum();
})();

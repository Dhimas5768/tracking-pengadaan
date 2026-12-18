(() => {
// Konfigurasi EmailJS
const EMAILJS_PUBLIC_KEY = 'doBRX2mGH7z8QEMgU';
const EMAILJS_SERVICE_ID = 'service_uxzwes8';
const EMAILJS_TEMPLATE_ID = 'template_7w55p9h';

if (window.emailjs && typeof window.emailjs.init === 'function') {
  window.emailjs.init(EMAILJS_PUBLIC_KEY);
}

// ============================================================================
// KONFIGURASI KODE PR UNIT (UNIT_PR_CODES)
// Memetakan nama unit (nama_lengkap dari tabel profiles) ke kode PR unit.
// Prioritas utama tetap membaca kolom `profiles.kode_unit` dari Supabase jika terisi.
// Kode bertanda "Sementara" dapat disesuaikan kapan saja sesuai ketetapan resmi.
// ============================================================================
const UNIT_PR_CODES = {
  // Kode resmi yang sudah ditetapkan
  'Kebun Ledo 1': 'LL1',
  'Kebun Ledo 2': 'LL2',
  'Kebun Ledo 3': 'LL3',

  // Kode singkatan sementara — silakan ubah sesuai kode resmi unit terkait
  'Kebun CP 1': 'KCP1',        // Sementara
  'Kebun CP 2': 'KCP2',        // Sementara
  'Kebun CP 3': 'KCP3',        // Sementara
  'Kebun Wirata 1': 'KWR1',    // Sementara
  'Kebun Wirata 2': 'KWR2',    // Sementara
  'Kebun Wirata 3': 'KWR3',    // Sementara
  'Kebun Wirata': 'KWR',       // Sementara
  'Kebun WHS 1': 'WHS1',       // Sementara
  'Kebun WHS 2': 'WHS2',       // Sementara
  'Kebun WHS 3': 'WHS3',       // Sementara
  'Kebun LPA': 'LPA',          // Sementara
  'Kebun BJI': 'BJI',          // Sementara
  'Kebun Aset': 'KAST',        // Sementara
  'Kebun Workshop': 'KWSH',    // Sementara
  'Kebun Central': 'KCTR',     // Sementara
  'Kebun KMP': 'KMP',          // Sementara
  'PKS CP 1': 'PCP1',          // Sementara
  'PKS CP 2': 'PCP2',          // Sementara
  'PKS CP 3': 'PCP3',          // Sementara
  'PKS Darmek': 'PDMK',        // Sementara
  'PKS WHS': 'PWHS',           // Sementara
  'PKS Ledo': 'PLDO',          // Sementara
  'PKS Wirata': 'PWRT',        // Sementara
  'CRO Pontianak': 'CROP',     // Sementara
  'Gudang Interport': 'GINT',  // Sementara
  'Dermaga Kartiasa': 'DKRT',  // Sementara
  'KBL': 'KBL'                 // Sementara
};

// ============================================================================
// KONFIGURASI SLOT CHOOSE FILE PER DEPARTEMEN (ATTACHMENT_SLOTS)
// Catatan: Nama label (`label`) dan batas ukuran (`maxSizeMb`) bersifat SEMENTARA
// (default awal) dan mudah diubah kapan saja sesuai ketetapan resmi kantor.
// Cukup ubah `label` atau `maxSizeMb` di bawah; tampilan & validasi otomatis menyesuaikan.
// ============================================================================
const ATTACHMENT_SLOTS = {
  user: [
    { key: 'user_slot_1', label: 'Dokumen Utama / Surat Pengajuan (PR)', required: true, maxSizeMb: 5 },
    { key: 'user_slot_2', label: 'Lampiran Data Pendukung', required: false, maxSizeMb: 5 },
    { key: 'user_slot_3', label: 'Lampiran Foto / Dokumen Tambahan', required: false, maxSizeMb: 5 }
  ],
  kabag: [
    { key: 'kabag_slot_1', label: 'Lembar Persetujuan / Disposisi Kabag', required: true, maxSizeMb: 5 },
    { key: 'kabag_slot_2', label: 'KAK / Spesifikasi Teknis', required: false, maxSizeMb: 5 },
    { key: 'kabag_slot_3', label: 'BOQ / Dokumen Pendukung Teknis', required: false, maxSizeMb: 5 },
    { key: 'kabag_slot_4', label: 'Lampiran Foto / Catatan Tambahan Kabag', required: false, maxSizeMb: 5 }
  ],
  hps: [
    { key: 'hps_slot_1', label: 'Berita Acara (BA) HPS / Verifikasi Harga', required: true, maxSizeMb: 5 },
    { key: 'hps_slot_2', label: 'Rekap Perbandingan Penawaran Vendor', required: false, maxSizeMb: 5 },
    { key: 'hps_slot_3', label: 'Lampiran Referensi Harga / Katalog', required: false, maxSizeMb: 5 },
    { key: 'hps_slot_4', label: 'Dokumen Pendukung HPS Lainnya', required: false, maxSizeMb: 5 }
  ],
  pengadaan: [
    { key: 'pengadaan_slot_1', label: 'Dokumen Resmi PO / Kontrak', required: true, maxSizeMb: 5 },
    { key: 'pengadaan_slot_2', label: 'Berita Acara Negosiasi / Penunjukan Vendor', required: false, maxSizeMb: 5 },
    { key: 'pengadaan_slot_3', label: 'Lampiran Spesifikasi / Rincian Item PO', required: false, maxSizeMb: 5 },
    { key: 'pengadaan_slot_4', label: 'Lampiran Foto / Dokumen Pendukung Pengadaan', required: false, maxSizeMb: 5 }
  ]
};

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
const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const STORAGE_BUCKET = 'dokumen-pengadaan';
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/pjpeg',
  'image/png',
  'image/x-png'
]);
const DEFAULT_MAX_FILE_SIZE_MB = 5;

function getMimeTypeByExtension(ext) {
  const cleanExt = String(ext || '').toLowerCase();
  if (cleanExt === '.pdf') return 'application/pdf';
  if (cleanExt === '.png') return 'image/png';
  return 'image/jpeg';
}

const DEPT_ARCHIVE_SECTIONS = [
  {
    key: 'user',
    title: '1. User / Pemohon Unit',
    subtitle: 'Dokumen PR & Lampiran Pendukung'
  },
  {
    key: 'kabag',
    title: '2. Kepala Bagian',
    subtitle: 'Disposisi Kabag, KAK / Spek Teknis & BOQ'
  },
  {
    key: 'hps',
    title: '3. Tim HPS',
    subtitle: 'BA HPS / Hasil Verifikasi Harga'
  },
  {
    key: 'pengadaan',
    title: '4. Tim Pengadaan',
    subtitle: 'Dokumen PO / Kontrak'
  }
];

function getSlotMaxSizeMb(slot) {
  const mb = Number(slot?.maxSizeMb);
  return Number.isFinite(mb) && mb > 0 ? mb : DEFAULT_MAX_FILE_SIZE_MB;
}

// Urutkan nama unit dari terpanjang agar pencocokan nama (misal "Kebun Wirata 3" vs "Kebun Wirata") akurat
const SORTED_UNIT_ENTRIES = Object.entries(UNIT_PR_CODES).sort((a, b) => b[0].length - a[0].length);

function getCurrentRomanMonth() {
  return ROMAN_MONTHS[new Date().getMonth()] || 'XII';
}

function getTodayIsoDate() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');
}

function resolveAccountUnitInfo(profile) {
  const rawDbCode = String(profile?.kode_unit || '').trim().toUpperCase();
  const rawName = String(profile?.nama_lengkap || '').trim();
  const lowerName = rawName.toLocaleLowerCase('id');

  let matchedUnitName = '';
  let mappedCode = '';

  for (const [unitName, code] of SORTED_UNIT_ENTRIES) {
    if (lowerName === unitName.toLocaleLowerCase('id')) {
      matchedUnitName = unitName;
      mappedCode = code;
      break;
    }
  }

  if (!matchedUnitName && lowerName) {
    for (const [unitName, code] of SORTED_UNIT_ENTRIES) {
      if (lowerName.includes(unitName.toLocaleLowerCase('id'))) {
        matchedUnitName = unitName;
        mappedCode = code;
        break;
      }
    }
  }

  if (!matchedUnitName && rawDbCode) {
    const foundByCode = SORTED_UNIT_ENTRIES.find(([, code]) => code.toUpperCase() === rawDbCode);
    if (foundByCode) matchedUnitName = foundByCode[0];
  }

  return {
    kodeUnit: rawDbCode || mappedCode,
    unitName: matchedUnitName
  };
}

function validateNomorPr(rawNoPr, expectedUnitCode) {
  const normalized = String(rawNoPr || '').trim().toUpperCase();
  if (normalized.length < 3 || !/^[A-Z0-9/.-]+$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      message: 'Nomor PR minimal 3 karakter dan hanya boleh berisi huruf, angka, /, - atau titik tanpa spasi.'
    };
  }

  const expected = String(expectedUnitCode || '').trim().toUpperCase();
  const parts = normalized.split(/[/-]/);
  const codeParts = expected.split(/[/-]/);
  const matchesUnit = parts.some((_, index) =>
    codeParts.every((part, offset) => part === parts[index + offset])
  );
  if (expected && !matchesUnit) {
    return {
      valid: false,
      normalized,
      message: 'Nama kebun / unit kerja tidak sesuai dengan kode surat (Nomor PR).'
    };
  }

  return { valid: true, normalized, message: '' };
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
  window.setTimeout(() => toast.remove(), 4500);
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

function formatFileSize(bytes) {
  const size = Number(bytes || 0);
  if (size >= 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(size / 1024))} KB`;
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

function formatWaktuLengkap(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function unduhFileAman(url, fileName) {
  const safeUrl = getSafeFileUrl(url);
  if (!safeUrl) {
    showToast('Tautan file tidak valid.', 'error');
    return;
  }

  const cleanName = String(fileName || 'dokumen-pengadaan').replace(/[\\/:*?"<>|]+/g, '_').trim() || 'dokumen-pengadaan';
  try {
    const response = await fetch(safeUrl, { credentials: 'omit' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = cleanName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
  } catch {
    window.open(safeUrl, '_blank', 'noopener,noreferrer');
  }
}

function createSlotGroupPicker(containerEl, idPrefix) {
  let currentDeptKey = '';
  let currentSlots = [];
  const filesBySlotKey = new Map();
  const inputBySlotKey = new Map();
  const renderFnBySlotKey = new Map();

  function buildSlots(deptKey) {
    currentDeptKey = deptKey;
    currentSlots = Array.isArray(ATTACHMENT_SLOTS[deptKey]) ? ATTACHMENT_SLOTS[deptKey] : [];
    filesBySlotKey.clear();
    inputBySlotKey.clear();
    renderFnBySlotKey.clear();

    if (!containerEl) return;
    containerEl.replaceChildren();
    containerEl.dataset.slotCount = String(currentSlots.length);

    const fragment = document.createDocumentFragment();
    currentSlots.forEach((slot, index) => {
      const inputId = `${idPrefix}_${slot.key}`;
      const slotMaxMb = getSlotMaxSizeMb(slot);
      const slotMaxBytes = slotMaxMb * 1024 * 1024;

      const card = document.createElement('div');
      card.className = 'attachment-slot-card';

      const header = document.createElement('div');
      header.className = 'slot-card-header';

      const labelGroup = document.createElement('div');
      labelGroup.className = 'slot-label-group';

      const labelEl = document.createElement('label');
      labelEl.className = 'slot-card-label';
      labelEl.htmlFor = inputId;
      labelEl.textContent = `${index + 1}. ${slot.label}`;

      const sizeHintEl = document.createElement('span');
      sizeHintEl.className = 'slot-size-hint';
      sizeHintEl.textContent = `PDF / Gambar · Maks. ${slotMaxMb} MB`;

      labelGroup.append(labelEl, sizeHintEl);

      const badgeEl = document.createElement('span');
      badgeEl.className = `slot-badge ${slot.required ? 'slot-badge-required' : 'slot-badge-optional'}`;
      badgeEl.textContent = slot.required ? 'Wajib' : 'Opsional';

      header.append(labelGroup, badgeEl);

      const inputWrap = document.createElement('div');
      inputWrap.className = 'slot-input-wrap';

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.id = inputId;
      fileInput.className = 'slot-file-input';
      fileInput.accept = '.pdf,.jpg,.jpeg,.png';

      const statusRow = document.createElement('div');
      statusRow.className = 'slot-file-status';
      statusRow.hidden = true;

      function renderSlotStatus() {
        const chosenFile = filesBySlotKey.get(slot.key);
        card.classList.toggle('has-file', Boolean(chosenFile));
        statusRow.replaceChildren();

        if (!chosenFile) {
          statusRow.hidden = true;
          return;
        }

        statusRow.hidden = false;
        const meta = document.createElement('div');
        meta.className = 'selected-file-meta';

        const nameEl = document.createElement('span');
        nameEl.className = 'selected-file-name';
        nameEl.textContent = chosenFile.name;
        nameEl.title = chosenFile.name;

        const sizeEl = document.createElement('span');
        sizeEl.className = 'selected-file-size';
        sizeEl.textContent = `(${formatFileSize(chosenFile.size)})`;

        meta.append(nameEl, sizeEl);

        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'btn-remove-file';
        resetBtn.textContent = 'Hapus / Reset';
        resetBtn.setAttribute('aria-label', `Hapus atau reset file pada slot ${slot.label}`);
        resetBtn.addEventListener('click', () => {
          filesBySlotKey.delete(slot.key);
          fileInput.value = '';
          renderSlotStatus();
        });

        statusRow.append(meta, resetBtn);
      }

      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (!file) {
          filesBySlotKey.delete(slot.key);
          renderSlotStatus();
          return;
        }

        const extension = file.name.match(/\.(pdf|jpe?g|png)$/i)?.[0];
        const rawMime = String(file.type || '').trim().toLowerCase();
        const mimeValid = rawMime === '' ? Boolean(extension) : ALLOWED_MIME_TYPES.has(rawMime);
        if (!extension || !mimeValid || file.size <= 0 || file.size > slotMaxBytes) {
          showToast(`File "${file.name}" ditolak. Pilih PDF, PNG, JPG, atau JPEG maksimal ${slotMaxMb} MB untuk slot "${slot.label}".`, 'error');
          fileInput.value = '';
          filesBySlotKey.delete(slot.key);
          renderSlotStatus();
          return;
        }

        filesBySlotKey.set(slot.key, file);
        renderSlotStatus();
      });

      inputBySlotKey.set(slot.key, fileInput);
      renderFnBySlotKey.set(slot.key, renderSlotStatus);
      renderSlotStatus();

      inputWrap.append(fileInput, statusRow);
      card.append(header, inputWrap);
      fragment.appendChild(card);
    });

    containerEl.appendChild(fragment);
  }

  function getSelectedEntries() {
    const entries = [];
    currentSlots.forEach((slot) => {
      const file = filesBySlotKey.get(slot.key);
      if (file) {
        entries.push({
          slot_key: slot.key,
          slot_label: slot.label,
          file
        });
      }
    });
    return entries;
  }

  return {
    setDepartment(deptKey) {
      buildSlots(deptKey);
    },
    getEntries() {
      return getSelectedEntries();
    },
    validate() {
      const entries = getSelectedEntries();
      if (entries.length === 0) {
        const firstSlot = currentSlots.find((s) => s.required) || currentSlots[0];
        if (firstSlot) inputBySlotKey.get(firstSlot.key)?.focus();
        return {
          valid: false,
          entries: [],
          message: firstSlot
            ? `Belum ada file lampiran yang dipilih. Wajib mengisi minimal Slot 1 ("${firstSlot.label}").`
            : 'Wajib mengunggah minimal 1 file bukti lampiran sebelum melanjutkan.'
        };
      }

      const missingRequired = currentSlots.find((slot) => slot.required && !filesBySlotKey.has(slot.key));
      if (missingRequired) {
        inputBySlotKey.get(missingRequired.key)?.focus();
        return {
          valid: false,
          entries: [],
          message: `Slot wajib "${missingRequired.label}" belum diisi. Silakan pilih file terlebih dahulu.`
        };
      }

      return {
        valid: true,
        entries,
        message: ''
      };
    },
    clear() {
      filesBySlotKey.clear();
      inputBySlotKey.forEach((input) => {
        input.value = '';
      });
      renderFnBySlotKey.forEach((renderFn) => renderFn());
    }
  };
}

function normalizeAttachmentList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const validItems = [];
  rawList.forEach((entry) => {
    if (!entry || typeof entry !== 'object') return;
    const safeUrl = getSafeFileUrl(String(entry.url || ''));
    if (!safeUrl) return;
    validItems.push({
      slot_key: String(entry.slot_key || '').trim(),
      slot_label: String(entry.slot_label || '').trim(),
      name: String(entry.name || 'Dokumen Lampiran').trim().slice(0, 180),
      url: safeUrl,
      path: String(entry.path || '').trim(),
      uploaded_by: String(entry.uploaded_by || '').trim(),
      uploaded_at: String(entry.uploaded_at || '').trim()
    });
  });
  return validItems;
}

function normalizeLampiranTahapan(item) {
  let rawObj = item?.lampiran_tahapan;
  if (typeof rawObj === 'string') {
    try {
      rawObj = JSON.parse(rawObj);
    } catch {
      rawObj = null;
    }
  }
  const source = rawObj && typeof rawObj === 'object' && !Array.isArray(rawObj) ? rawObj : {};
  const result = {
    user: normalizeAttachmentList(source.user),
    kabag: normalizeAttachmentList(source.kabag),
    hps: normalizeAttachmentList(source.hps),
    pengadaan: normalizeAttachmentList(source.pengadaan)
  };

  // Backward-compatible: tetap tampilkan file_kak_url lama di kelompok User jika belum tercatat di lampiran_tahapan
  const legacyUrl = getSafeFileUrl(String(item?.file_kak_url || ''));
  if (legacyUrl && !result.user.some((file) => file.url === legacyUrl)) {
    result.user.unshift({
      slot_key: '',
      slot_label: '',
      name: 'Dokumen Spek / KAK (Arsip Lama)',
      url: legacyUrl,
      path: '',
      uploaded_by: String(item?.unit_kerja || 'Pemohon Unit'),
      uploaded_at: String(item?.created_at || '')
    });
  }

  return result;
}

function hitungTotalLampiran(item) {
  const arsip = normalizeLampiranTahapan(item);
  return arsip.user.length + arsip.kabag.length + arsip.hps.length + arsip.pengadaan.length;
}

// Fungsi pembantu untuk kirim email notifikasi
async function kirimNotifikasiEmail(permintaanId, statusBaru, picBaru, catatan) {
  const { data: docInfo, error } = await db
    .from('permintaan_barang')
    .select('no_dokumen, judul_permintaan, daftar_po, profiles(email)')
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

function getDaftarPo(item) {
  let daftar = item?.daftar_po;
  if (typeof daftar === 'string') {
    try { daftar = JSON.parse(daftar); } catch { daftar = null; }
  }
  if (Array.isArray(daftar) && daftar.length) {
    return daftar.filter((po) => po && typeof po === 'object' && !Array.isArray(po) && typeof po.nomor_po === 'string' && po.nomor_po.trim() && po.nomor_po.trim() !== '-');
  }
  const nomor = typeof item?.nomor_po === 'string' ? item.nomor_po.trim() : '';
  return nomor && nomor !== '-' ? [{ nomor_po: nomor, tanggal_po: item.tanggal_po || '', status: getTahapKode(item) === 7 ? 'dibatalkan' : 'aktif', alasan_batal: null, created_at: item.created_at || '', dibatalkan_at: null }] : [];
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
let onlyMyActions = false;
let editingRevisionId = null;
let isLoadingRevision = false;
let isSubmittingPengajuan = false;
const processingPermintaan = new Set();
const hpsStartTimeById = new Map();

const userSlotPicker = createSlotGroupPicker(
  document.getElementById('userAttachmentSlots'),
  'userSlotInput'
);
userSlotPicker.setDepartment('user');

const actionSlotPicker = createSlotGroupPicker(
  document.getElementById('actionAttachmentSlots'),
  'actionSlotInput'
);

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

function getLabelRoleAktif() {
  if (!currentProfile?.role) return '';
  if (isRoleKabag(currentProfile.role)) return labelKabag(currentProfile.role);
  return {
    user: 'Pemohon Unit',
    hps: 'Tim HPS',
    pengadaan: 'Tim Pengadaan'
  }[currentProfile.role] || String(currentProfile.role).toUpperCase();
}

async function unggahLampiranDepartemen(slotEntries, deptKey) {
  const uploadedItems = [];
  const uploadedPaths = [];
  const uploadedAt = new Date().toISOString();
  const uploaderName = `${currentProfile?.nama_lengkap || 'Pengguna'} (${getLabelRoleAktif()})`;

  for (let i = 0; i < slotEntries.length; i++) {
    const entry = slotEntries[i];
    const file = entry.file;
    const slotKey = String(entry.slot_key || `${deptKey}_slot_${i + 1}`).trim();
    const slotLabel = String(entry.slot_label || '').trim();
    const safeSlotToken = slotKey.replace(/[^a-z0-9_-]/gi, '').toLowerCase() || `slot_${i + 1}`;
    const extensionMatch = file.name.match(/\.(pdf|jpe?g|png)$/i);
    const extension = extensionMatch ? extensionMatch[0].toLowerCase() : '.pdf';
    const contentType = getMimeTypeByExtension(extension);
    const storagePath = `${deptKey}_${safeSlotToken}_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 10)}${extension}`;

    const { error: uploadError } = await db.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, file, { contentType });

    if (uploadError) {
      console.error(`Gagal mengunggah lampiran (${file.name}):`, uploadError);
      if (uploadedPaths.length > 0) {
        await db.storage.from(STORAGE_BUCKET).remove(uploadedPaths).catch(() => {});
      }
      return {
        ok: false,
        items: [],
        message: `Gagal mengunggah file "${file.name}". Periksa koneksi lalu coba lagi.`
      };
    }

    uploadedPaths.push(storagePath);
    const { data: publicData } = db.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    uploadedItems.push({
      slot_key: slotKey,
      slot_label: slotLabel,
      name: String(file.name || `lampiran_${i + 1}${extension}`).trim().slice(0, 180),
      url: publicData.publicUrl,
      path: storagePath,
      uploaded_by: uploaderName,
      uploaded_at: uploadedAt
    });
  }

  return {
    ok: true,
    items: uploadedItems,
    message: ''
  };
}

async function hapusLampiranYatim(uploadedItems) {
  if (!Array.isArray(uploadedItems) || uploadedItems.length === 0) return;
  const paths = uploadedItems.map((entry) => String(entry?.path || '').trim()).filter(Boolean);
  if (paths.length === 0) return;
  await db.storage.from(STORAGE_BUCKET).remove(paths).catch(() => {});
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
      item.nomor_po,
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
      || (statusFilter === 'selesai' && tahap === 6)
      || (statusFilter === 'po-batal' && tahap === 7);
    const cocokAksiSaya = !onlyMyActions
      || (bolehAksiKabag(item) && [2, 3].includes(tahap))
      || (currentProfile?.role === 'hps' && tahap === 4)
      || (currentProfile?.role === 'pengadaan' && [5, 7].includes(tahap))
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

function terapkanPetunjukKodeUnitUser() {
  if (currentProfile?.role !== 'user') return;
  const { kodeUnit, unitName } = resolveAccountUnitInfo(currentProfile);
  const noDokInput = document.getElementById('noDokumen');
  const prHint = document.getElementById('prFormatHint');
  const unitSelect = document.getElementById('unitKerja');
  const contoh = `007/${kodeUnit || 'LL1'}/${getCurrentRomanMonth()}/${new Date().getFullYear()}`;

  if (noDokInput) {
    noDokInput.placeholder = `Contoh: ${contoh}`;
  }
  if (prHint) {
    prHint.textContent = 'Format bebas/custom sesuai surat resmi unit; cantumkan kode unit jika tersedia (contoh: 007/LL1/XII/2026 atau 200/WCT-WHS/XI/2026).';
  }
  if (unitSelect && unitName && !editingRevisionId && isValidUnitKerja(unitName)) {
    unitSelect.value = unitName;
  }
}

// 1. Cek Login & Ambil Role (+ kode_unit dari profiles)
async function initDashboard() {
  if (!db) {
    alert('Layanan sistem tidak dapat dimuat. Periksa koneksi internet lalu muat ulang halaman.');
    const tbody = document.getElementById('tabelBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="4" class="table-error">Layanan sistem gagal dimuat. Silakan muat ulang halaman.</td></tr>';
    }
    return;
  }

  try {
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

    let { data: profil, error } = await db
      .from('profiles')
      .select('nama_lengkap,role,kode_unit')
      .eq('id', user.id)
      .single();

    // Fallback aman jika kolom kode_unit belum tersedia di environment tertentu
    if (error && String(error.code || '') === '42703') {
      const fallbackRes = await db
        .from('profiles')
        .select('nama_lengkap,role')
        .eq('id', user.id)
        .single();
      profil = fallbackRes.data;
      error = fallbackRes.error;
    }

    if (error || !profil) {
      if (error) console.error('Gagal memuat profil pengguna:', error);
      alert('Profil pengguna tidak dapat dimuat. Hubungi administrator.');
      await db.auth.signOut().catch(() => {});
      window.location.href = 'login.html';
      return;
    }

    currentProfile = profil;
    document.getElementById('poQuickActions').hidden = profil.role !== 'pengadaan';
    const labelRoleNavbar = isRoleKabag(profil.role)
      ? labelKabag(profil.role)
      : String(profil.role || '').toUpperCase();
    document.getElementById('infoUser').textContent = `${profil.nama_lengkap} (${labelRoleNavbar})`;

    const roleHeading = isRoleKabag(profil.role)
      ? {
          title: `Dashboard ${labelKabag(profil.role)}`,
          subtitle: `Verifikasi pengajuan divisi ${labelKabag(profil.role)}, unggah disposisi, KAK/Spek Teknis & BOQ, lalu teruskan ke Tim HPS.`
        }
      : {
          hps: {
            title: 'Dashboard Tim HPS',
            subtitle: 'Verifikasi dokumen masuk, unggah BA HPS / hasil pemeriksaan harga dengan target SLA 3 hari.'
          },
          pengadaan: {
            title: 'Dashboard Tim Pengadaan',
            subtitle: 'Monitoring proses pengadaan dan closing penerbitan Nomor & Dokumen PO / Kontrak.'
          },
          user: {
            title: 'Dashboard Pengajuan Unit',
            subtitle: 'Buat pengajuan Nomor PR baru beserta dokumen PR & lampiran pendukung, lalu pantau status pengadaan.'
          }
        }[profil.role];

    if (roleHeading) {
      document.getElementById('dashboardTitle').textContent = roleHeading.title;
      document.getElementById('dashboardSubtitle').textContent = roleHeading.subtitle;
      document.title = `${roleHeading.title} - Tracking Pengadaan`;
    }

    if (profil.role === 'user') {
      document.getElementById('sectionFormUser').style.display = 'block';
      terapkanPetunjukKodeUnitUser();
    }

    await muatDataPermintaan();
  } catch (err) {
    console.error('Terjadi gangguan jaringan saat inisialisasi dashboard:', err);
    const tbody = document.getElementById('tabelBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="4" class="table-error">Gagal terhubung ke server. Periksa koneksi internet lalu muat ulang halaman.</td></tr>';
    }
    showToast('Gagal terhubung ke server. Periksa koneksi internet Anda.', 'error');
  }
}

// 2. Muat Daftar Permintaan Barang
async function muatDataPermintaan() {
  const tbody = document.getElementById('tabelBody');
  const pageSize = 500;
  const semuaData = [];
  let start = 0;

  try {
    while (true) {
      let query = db
        .from('permintaan_barang')
        .select('id,no_dokumen,unit_kerja,kabag_tujuan,judul_permintaan,deskripsi_barang,file_kak_url,lampiran_tahapan,nomor_po,tanggal_po,daftar_po,tahap_kode,created_at,updated_at,status_saat_ini,pic_saat_ini,is_revisi');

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
  } catch (err) {
    console.error('Terjadi gangguan jaringan saat memuat permintaan barang:', err);
    permintaanData = [];
    perbaruiRingkasan(permintaanData);
    tbody.innerHTML = '<tr><td colspan="4" class="table-error">Gagal memuat data karena gangguan jaringan. Silakan muat ulang halaman.</td></tr>';
  }
}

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
      'Nomor PR': sanitizeExcelCell(item.no_dokumen),
      'Kebun / Unit': sanitizeExcelCell(item.unit_kerja),
      'Kabag Tujuan': sanitizeExcelCell(labelKabag(item.kabag_tujuan)),
      'Nama Permintaan Barang': sanitizeExcelCell(item.judul_permintaan),
      Deskripsi: sanitizeExcelCell(item.deskripsi_barang),
      'PIC Saat Ini': sanitizeExcelCell(item.pic_saat_ini),
      'Status Terkini': sanitizeExcelCell(item.status_saat_ini),
      'Nomor PO / Kontrak': sanitizeExcelCell(nomorPoAktif(item) || (getTahapKode(item) === 7 ? 'PO Dibatalkan' : '-')),
      'Tanggal PO / Kontrak': sanitizeExcelCell(item.tanggal_po ? formatTanggalSingkat(item.tanggal_po) : '-'),
      Realisasi: sanitizeExcelCell(
        getTahapKode(item) === 6 ? 'Selesai (PO / Kontrak Terbit)'
          : getTahapKode(item) === 7 ? 'PO Dibatalkan'
            : 'Dalam Proses'
      )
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
    showToast(`Laporan Excel berhasil diekspor (${rows.length} pengajuan PR).`);
  } catch (error) {
    console.error('Gagal menghasilkan laporan Excel:', error);
    showToast('Laporan Excel gagal dibuat. Silakan coba lagi.', 'error');
  }
});

function renderTabelPermintaan(data) {
  const tbody = document.getElementById('tabelBody');
  if (data.length === 0) {
    const pesan = permintaanData.length === 0
      ? 'Belum ada pengajuan permintaan barang.'
      : 'Tidak ada Nomor PR yang sesuai dengan pencarian atau filter.';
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

    const totalArsip = hitungTotalLampiran(item);
    const arsipInfoHtml = totalArsip > 0
      ? `<span class="table-archive-summary">Arsip terlampir: <strong>${totalArsip} file</strong> (buka di Detail &amp; Arsip)</span>`
      : '<span class="table-archive-summary">Belum ada lampiran terarsip</span>';

    const deskripsiHtml = item.deskripsi_barang
      ? `<div class="table-description">${escapeHtml(item.deskripsi_barang)}</div>`
      : '';

    const nomorPoClean = nomorPoAktif(item) || (tahap === 7 ? 'PO Dibatalkan' : '');
    const tglPoLabel = '';
    const poBadgeHtml = nomorPoClean
      ? `<div class="table-po-badge">PO / Kontrak: ${escapeHtml(nomorPoClean)}${escapeHtml(tglPoLabel)}</div>`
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
        ${arsipInfoHtml}
        ${poBadgeHtml}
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

// Standarisasi 3 kategori warna status:
// - status-selesai (Hijau): tahap 6 (PO / Kontrak terbit)
// - status-ditolak (Merah): tahap 1 (Ditolak / dikembalikan untuk revisi)
// - status-po-batal (Oranye): tahap 7 (PO Dibatalkan)
// - status-proses  (Kuning): tahap 2, 3, 4, 5 (Sedang berjalan / menunggu verifikasi)
function statusClass(tahap) {
  if (tahap === 1) return 'status-ditolak';
  if (tahap === 6) return 'status-selesai';
  if (tahap === 7) return 'status-po-batal';
  return 'status-proses';
}

// 3. Tombol Aksi Sesuai Alur (User -> Kepala Bagian -> HPS -> Pengadaan)
function buatTombolAksi(item) {
  const role = currentProfile.role;
  const tahap = getTahapKode(item);
  const actionButton = (action, className, label) => `
    <button type="button" class="btn-sm ${className}" data-action="${action}" data-id="${escapeHtml(item.id)}">${label}</button>
  `;
  const historyButton = actionButton('view-history', 'btn-history', 'Detail & Arsip');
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

  // Tahap 3: Kepala Bagian sesuai kabag_tujuan memperbarui progres, menyetujui + upload bukti disposisi, atau menolak
  if (bolehAksiKabag(item) && tahap === 3) {
    return actionGroup(`
      ${actionButton('update-kabag', 'btn-green-outline', 'Update Progres')}
      ${actionButton('complete-kak', 'btn-green', 'Setujui & Lanjut ke Tim HPS')}
      ${actionButton('reject-kabag', 'btn-danger', 'Tolak / Kembalikan ke User')}
    `);
  }

  // Tahap 4: HPS dapat mencatat progres berulang, meneruskan (+ upload BA HPS), atau meminta revisi.
  if (role === 'hps' && tahap === 4) {
    return actionGroup(`
      ${actionButton('update-hps', 'btn-green-outline', 'Update Progres HPS')}
      ${actionButton('forward-procurement', 'btn-green', 'Teruskan ke Pengadaan')}
      ${actionButton('revise-spec', 'btn-danger', 'Revisi Spek')}
    `);
  }

  // Tahap 5: hanya Tim Pengadaan yang dapat memperbarui progres atau closing PO / Kontrak.
  if (tahap === 5) {
    if (role === 'pengadaan') {
      return actionGroup(`
        ${actionButton('update-procurement', 'btn-green-outline', 'Update Progres Pengadaan')}
        ${actionButton('complete', 'btn-green', 'Closing / Terbit PO & Kontrak')}
        ${actionButton('create-new-po', 'btn-blue', 'Create PO Baru')}
      `);
    }
    return actionGroup('<span class="table-waiting">Diproses Tim Pengadaan</span>');
  }

  // Tahap 6: PO / Kontrak sudah terbit. Tim Pengadaan dapat membatalkan PO atau menerbitkan PO baru.
  if (tahap === 6) {
    if (role === 'pengadaan') {
      return actionGroup(`
        ${getDaftarPo(item).some((po) => po.status === 'aktif') ? actionButton('cancel-po', 'btn-danger', 'Batalkan PO') : ''}
        ${actionButton('create-new-po', 'btn-blue', 'Create PO Baru')}
      `);
    }
    return actionGroup('<span class="table-complete">Selesai (PO / Kontrak Terbit)</span>');
  }

  // Tahap 7: PO dibatalkan. Tim Pengadaan dapat menerbitkan PO baru memakai dokumen PR yang sama.
  if (tahap === 7) {
    if (role === 'pengadaan') {
      return actionGroup(`
        ${actionButton('create-new-po', 'btn-blue', 'Create PO Baru')}
      `);
    }
    return actionGroup('<span class="table-waiting">PO Dibatalkan — menunggu tindak lanjut Tim Pengadaan</span>');
  }

  return actionGroup(`<span class="table-waiting">Menunggu ${escapeHtml(item.pic_saat_ini)}</span>`);
}

async function mulaiModeRevisi(item) {
  if (currentProfile?.role !== 'user' || getTahapKode(item) !== 1 || !item.is_revisi) {
    showToast('Permintaan ini tidak sedang menunggu perbaikan dari unit.', 'error');
    return;
  }
  if (isLoadingRevision || isSubmittingPengajuan) return;

  isLoadingRevision = true;
  const previousRevisionId = editingRevisionId;
  editingRevisionId = String(item.id);
  const submitButton = document.getElementById('btnKirimPengajuan');
  submitButton.textContent = 'Memuat Data Revisi...';
  submitButton.disabled = true;

  try {
    let previousNotes = null;
    try {
      const { data, error } = await db
        .from('tracking_logs')
        .select('catatan,created_at')
        .eq('permintaan_id', item.id)
        .ilike('tahap_nama', 'PIC Unit%')
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) {
        console.error('Gagal memuat catatan pengajuan sebelumnya:', error);
        showToast('Catatan sebelumnya tidak dapat dimuat. Anda tetap bisa memperbaiki data dan mengisi catatan kembali.', 'error');
      } else {
        previousNotes = data;
      }
    } catch (err) {
      console.error('Gangguan jaringan saat memuat catatan revisi:', err);
      showToast('Catatan sebelumnya tidak dapat dimuat. Anda tetap bisa memperbaiki data.', 'error');
    }

    const statusMatch = String(item.status_saat_ini || '').match(/^Dikembalikan\s+(?:Kabag(?:\s+[^:]+)?|HPS)\s*:\s*([\s\S]*)$/i);
    const alasan = statusMatch?.[1]?.trim() || 'Alasan penolakan tidak tersedia.';

    document.getElementById('noDokumen').value = item.no_dokumen || '';
    document.getElementById('unitKerja').value = item.unit_kerja || '';
    document.getElementById('kabagTujuan').value = isValidKabagTujuan(item.kabag_tujuan) ? item.kabag_tujuan : '';
    document.getElementById('judulPermintaan').value = item.judul_permintaan || '';
    document.getElementById('deskripsiBarang').value = item.deskripsi_barang || '';
    document.getElementById('catatanAwal').value = previousNotes?.[0]?.catatan || '';
    userSlotPicker.clear();

    document.getElementById('revisionDocumentNumber').textContent = item.no_dokumen || '-';
    document.getElementById('revisionReason').textContent = alasan;
    document.getElementById('revisionModeBanner').style.display = 'block';
    submitButton.textContent = 'Simpan Perbaikan & Kirim Ulang ke Kabag Tujuan';
    submitButton.disabled = false;
    document.getElementById('formPengajuan').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    console.error('Gagal menyiapkan Mode Revisi:', err);
    editingRevisionId = previousRevisionId;
    submitButton.textContent = editingRevisionId
      ? 'Simpan Perbaikan & Kirim Ulang ke Kabag Tujuan'
      : 'Kirim ke Kabag Tujuan';
    submitButton.disabled = false;
  } finally {
    isLoadingRevision = false;
  }
}

function keluarModeRevisi() {
  editingRevisionId = null;
  document.getElementById('formPengajuan').reset();
  userSlotPicker.clear();
  document.getElementById('revisionModeBanner').style.display = 'none';
  document.getElementById('btnKirimPengajuan').textContent = 'Kirim ke Kabag Tujuan';
  document.getElementById('btnKirimPengajuan').disabled = false;
  terapkanPetunjukKodeUnitUser();
}

document.getElementById('btnCancelRevision').addEventListener('click', keluarModeRevisi);

// ============================================================================
// MODAL REPORT INFORMASI & ARSIP PENGADAAN (#historyModal)
// ============================================================================
const historyModal = document.getElementById('historyModal');
const historyModalList = document.getElementById('historyModalList');
const historyModalFeedback = document.getElementById('historyModalFeedback');
const historyModalArchives = document.getElementById('historyModalArchives');
let activeHistoryRequestId = 0;
let lastHistoryTrigger = null;

function buatTombolAksiLampiran(fileObj) {
  const wrap = document.createElement('div');
  wrap.className = 'archive-file-actions';

  const safeUrl = getSafeFileUrl(fileObj.url);
  if (!safeUrl) return wrap;

  const viewLink = document.createElement('a');
  viewLink.href = safeUrl;
  viewLink.target = '_blank';
  viewLink.rel = 'noopener noreferrer';
  viewLink.className = 'btn-file-action';
  viewLink.textContent = 'Lihat';

  const downloadBtn = document.createElement('button');
  downloadBtn.type = 'button';
  downloadBtn.className = 'btn-file-action btn-file-download';
  downloadBtn.textContent = 'Unduh';
  downloadBtn.addEventListener('click', () => {
    unduhFileAman(safeUrl, fileObj.name);
  });

  wrap.append(viewLink, downloadBtn);
  return wrap;
}

function renderArsipPerDepartemen(item) {
  if (!historyModalArchives) return;
  historyModalArchives.replaceChildren();

  const arsip = normalizeLampiranTahapan(item);
  const fragment = document.createDocumentFragment();

  DEPT_ARCHIVE_SECTIONS.forEach((section) => {
    const files = arsip[section.key] || [];
    const card = document.createElement('div');
    card.className = 'archive-dept-card';

    const header = document.createElement('div');
    header.className = 'archive-dept-header';

    const titleWrap = document.createElement('div');
    const titleEl = document.createElement('div');
    titleEl.className = 'archive-dept-title';
    titleEl.textContent = section.title;

    const subEl = document.createElement('span');
    subEl.className = 'archive-dept-subtitle';
    subEl.textContent = section.subtitle;
    titleWrap.append(titleEl, subEl);

    const countBadge = document.createElement('span');
    countBadge.className = `archive-count-badge${files.length > 0 ? ' has-files' : ''}`;
    countBadge.textContent = `${files.length} file`;

    header.append(titleWrap, countBadge);
    card.appendChild(header);

    if (files.length === 0) {
      const emptyEl = document.createElement('p');
      emptyEl.className = 'archive-empty';
      emptyEl.textContent = 'Belum ada dokumen diunggah pada tahap ini.';
      card.appendChild(emptyEl);
    } else {
      const ul = document.createElement('ul');
      ul.className = 'archive-file-list';
      files.forEach((fileObj) => {
        const li = document.createElement('li');
        li.className = 'archive-file-item';

        const slotBadge = document.createElement('span');
        if (fileObj.slot_label) {
          slotBadge.className = 'archive-slot-badge';
          slotBadge.textContent = fileObj.slot_label;
        } else {
          slotBadge.className = 'archive-slot-badge archive-slot-badge-legacy';
          slotBadge.textContent = 'Lampiran Arsip';
        }
        li.appendChild(slotBadge);

        const nameEl = document.createElement('div');
        nameEl.className = 'archive-file-name';
        nameEl.textContent = fileObj.name || 'Dokumen Lampiran';
        li.appendChild(nameEl);

        const metaParts = [];
        if (fileObj.uploaded_by) metaParts.push(`Oleh: ${fileObj.uploaded_by}`);
        const formattedTime = formatWaktuLengkap(fileObj.uploaded_at);
        if (formattedTime) metaParts.push(formattedTime);

        if (metaParts.length > 0) {
          const metaEl = document.createElement('div');
          metaEl.className = 'archive-file-meta';
          metaEl.textContent = metaParts.join(' · ');
          li.appendChild(metaEl);
        }

        li.appendChild(buatTombolAksiLampiran(fileObj));
        ul.appendChild(li);
      });
      card.appendChild(ul);
    }

    fragment.appendChild(card);
  });

  historyModalArchives.appendChild(fragment);
}

function tutupModalRiwayat() {
  if (!historyModal || historyModal.hidden) return;
  activeHistoryRequestId += 1;
  historyModal.hidden = true;
  if (actionModal?.hidden !== false) {
    document.body.classList.remove('modal-open');
  }
  if (lastHistoryTrigger && typeof lastHistoryTrigger.focus === 'function') {
    lastHistoryTrigger.focus();
  }
  lastHistoryTrigger = null;
}

async function bukaModalRiwayat(item, triggerButton) {
  if (!historyModal) return;
  const requestId = ++activeHistoryRequestId;
  lastHistoryTrigger = triggerButton || null;
  const tahap = getTahapKode(item);

  document.getElementById('historyModalNoDok').textContent = item.no_dokumen || '-';
  document.getElementById('historyModalUnit').textContent = item.unit_kerja || '-';
  document.getElementById('historyModalKabag').textContent = labelKabag(item.kabag_tujuan) || '-';
  document.getElementById('historyModalTitle').textContent = item.judul_permintaan || 'Report Informasi & Arsip Pengadaan';

  const statusBadge = document.getElementById('historyModalStatusBadge');
  if (statusBadge) {
    statusBadge.className = `tag-status ${statusClass(tahap)}`;
    statusBadge.textContent = item.status_saat_ini || '-';
  }
  document.getElementById('historyModalStatus').textContent = `Posisi PIC: ${item.pic_saat_ini || '-'}`;

  const nomorPo = nomorPoAktif(item);
  const poPill = document.getElementById('historyModalPoPill');
  const poPillText = document.getElementById('historyModalNomorPo');
  const poInfoEl = document.getElementById('historyModalPoInfo');
  const deskripsiEl = document.getElementById('historyModalDeskripsi');
  const summaryBox = document.getElementById('historyModalSummary');

  if (nomorPo) {
    const tanggalLabel = item.tanggal_po ? ` (${formatTanggalSingkat(item.tanggal_po)})` : '';
    if (poPill && poPillText) {
      poPillText.textContent = `${nomorPo}${tanggalLabel}`;
      poPill.hidden = false;
    }
    if (poInfoEl) {
      const labelPoModal = tahap === 7
        ? `Nomor PO / Kontrak (Dibatalkan): ${nomorPo}${item.tanggal_po ? ` · Tanggal PO: ${formatTanggalSingkat(item.tanggal_po)}` : ''}`
        : `Nomor PO / Kontrak Terbit: ${nomorPo}${item.tanggal_po ? ` · Tanggal PO: ${formatTanggalSingkat(item.tanggal_po)}` : ''}`;
      poInfoEl.textContent = labelPoModal;
      poInfoEl.hidden = false;
    }
  } else {
    if (poPill) poPill.hidden = true;
    if (poInfoEl) {
      poInfoEl.textContent = '';
      poInfoEl.hidden = true;
    }
  }

  if (poInfoEl) {
    renderDaftarPo(poInfoEl, item);
    poInfoEl.hidden = getDaftarPo(item).length === 0;
  }

  if (deskripsiEl) {
    deskripsiEl.textContent = item.deskripsi_barang
      ? `Deskripsi Kebutuhan: ${item.deskripsi_barang}`
      : 'Deskripsi Kebutuhan: -';
  }
  if (summaryBox) {
    summaryBox.hidden = false;
  }

  renderArsipPerDepartemen(item);

  historyModalList.replaceChildren();
  historyModalFeedback.className = 'table-muted';
  historyModalFeedback.textContent = 'Memuat riwayat tahapan…';
  historyModalFeedback.hidden = false;

  historyModal.hidden = false;
  document.body.classList.add('modal-open');
  document.getElementById('btnCloseHistoryModal')?.focus();

  let logs = [];
  try {
    const { data, error } = await db
      .from('tracking_logs')
      .select('created_at,tahap_nama,keterangan,catatan,lampiran')
      .eq('permintaan_id', item.id)
      .order('created_at', { ascending: false });

    if (requestId !== activeHistoryRequestId) return;

    if (error) {
      console.error('Gagal memuat riwayat tracking dokumen:', error);
      historyModalFeedback.className = 'table-error';
      historyModalFeedback.textContent = 'Gagal memuat riwayat tahapan. Silakan coba lagi.';
      return;
    }
    logs = data || [];
  } catch (err) {
    if (requestId !== activeHistoryRequestId) return;
    console.error('Gangguan jaringan saat memuat riwayat tracking:', err);
    historyModalFeedback.className = 'table-error';
    historyModalFeedback.textContent = 'Gagal memuat riwayat karena gangguan jaringan. Silakan coba lagi.';
    return;
  }

  const daftarLog = logs;
  if (daftarLog.length === 0) {
    historyModalFeedback.className = 'table-muted';
    historyModalFeedback.textContent = 'Belum ada catatan riwayat untuk Nomor PR ini.';
    return;
  }

  historyModalFeedback.hidden = true;
  const logFragment = document.createDocumentFragment();
  daftarLog.forEach((log) => {
    const waktu = formatWaktuLengkap(log.created_at);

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

    const logFiles = normalizeAttachmentList(log.lampiran);
    if (logFiles.length > 0) {
      const attachWrap = document.createElement('div');
      attachWrap.className = 'timeline-attachments';
      logFiles.forEach((fileObj) => {
        const safeUrl = getSafeFileUrl(fileObj.url);
        if (!safeUrl) return;
        const link = document.createElement('a');
        link.href = safeUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'btn-file-action';
        const prefixLabel = fileObj.slot_label ? `${fileObj.slot_label}: ` : '';
        link.textContent = `Lihat — ${prefixLabel}${fileObj.name}`;
        attachWrap.appendChild(link);
      });
      li.appendChild(attachWrap);
    }

    logFragment.appendChild(li);
  });
  historyModalList.appendChild(logFragment);
}

document.getElementById('btnCloseHistoryModal')?.addEventListener('click', tutupModalRiwayat);
document.getElementById('btnCloseHistoryFooter')?.addEventListener('click', tutupModalRiwayat);
historyModal?.addEventListener('click', (event) => {
  if (event.target === historyModal) tutupModalRiwayat();
});

// ============================================================================
// MODAL AKSI TAHAPAN DEPARTEMEN (#actionModal)
// Menggantikan window.prompt agar mendukung multi-file upload wajib & input PO
// ============================================================================
const actionModal = document.getElementById('actionModal');
const actionModalForm = document.getElementById('actionModalForm');
const actionPoFields = document.getElementById('actionPoFields');
const actionNomorPoInput = document.getElementById('actionNomorPo');
const actionTanggalPoInput = document.getElementById('actionTanggalPo');
const actionUploadGroup = document.getElementById('actionUploadGroup');
const actionUploadLabel = document.getElementById('actionUploadLabel');
const actionUploadHint = document.getElementById('actionUploadHint');
const actionCatatanLabel = document.getElementById('actionCatatanLabel');
const actionCatatanInput = document.getElementById('actionCatatanInput');
const btnConfirmActionModal = document.getElementById('btnConfirmActionModal');

let activeActionContext = null;
let lastActionTrigger = null;
let isSubmittingActionModal = false;

function bukaModalMultiPo(mode, initial, trigger) {
  if (currentProfile?.role !== 'pengadaan') return;
  const candidates = permintaanData.filter((item) => [5, 6, 7].includes(getTahapKode(item)) &&
    (mode !== 'cancel' || getDaftarPo(item).some((po) => po.status === 'aktif')));
  const unit = document.getElementById('poUnit');
  const pr = document.getElementById('poPr');
  const list = document.getElementById('poList');
  bukaModalAksi({
    item: initial || {}, multiPo: mode,
    title: mode === 'create' ? 'Create PO Baru' : 'Batalkan PO',
    subtitle: 'Pilih unit dan nomor PR. Arsip PR tetap dipertahankan.',
    requirePo: mode === 'create', optionalFiles: mode === 'create', deptAttachmentKey: 'pengadaan',
    requireNote: mode === 'cancel', noteLabel: mode === 'cancel' ? 'Alasan Pembatalan PO' : 'Catatan (Opsional)',
    dangerButton: mode === 'cancel', confirmText: mode === 'cancel' ? 'Batalkan PO Terpilih' : 'Terbitkan PO Baru',
    onSubmit: ({ catatan, files, nomorPo, tanggalPo }) => {
      const item = candidates.find((row) => String(row.id) === pr.value);
      if (!item) return false;
      return mode === 'create' ? buatPoBaruDariPrLama(item, nomorPo, tanggalPo, catatan, files)
        : batalkanPo(item, catatan, [...list.querySelectorAll('input:checked')].map((el) => el.value));
    }
  }, trigger);
  unit.replaceChildren(new Option('Semua Unit', ''));
  [...new Set(permintaanData.map((item) => item.unit_kerja).filter(Boolean))].sort().forEach((value) => unit.add(new Option(value, value)));
  unit.value = initial?.unit_kerja || '';
  function renderList() {
    list.replaceChildren();
    const item = candidates.find((row) => String(row.id) === pr.value);
    document.getElementById('actionModalNoPr').textContent = item?.no_dokumen || '-';
    document.getElementById('actionModalUnit').textContent = item?.unit_kerja || '-';
    document.getElementById('poListLabel').textContent = mode === 'cancel' ? 'Pilih Nomor PO Aktif' : 'PO yang sudah ada pada PR ini';
    const entries = item ? getDaftarPo(item) : [];
    entries.forEach((po, index) => {
      if (mode === 'cancel' && po.status !== 'aktif') return;
      const row = document.createElement(mode === 'cancel' ? 'label' : 'div');
      row.className = 'po-list-item';
      if (mode === 'cancel') {
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox'; checkbox.value = String(index); row.appendChild(checkbox);
      }
      const text = document.createElement('span');
      text.textContent = `${po.nomor_po} — ${po.status === 'aktif' ? 'Aktif' : 'Dibatalkan'}${po.alasan_batal ? ` · Alasan: ${po.alasan_batal}` : ''}`;
      row.appendChild(text); list.appendChild(row);
    });
    if (!list.children.length) list.textContent = item ? 'Belum ada PO aktif.' : 'Pilih PR terlebih dahulu.';
  }
  function renderPr(selected = '') {
    pr.replaceChildren(new Option('Pilih Nomor PR', ''));
    candidates.filter((item) => !unit.value || item.unit_kerja === unit.value).forEach((item) => {
      pr.add(new Option(`${item.no_dokumen || '-'} — ${item.unit_kerja || '-'} — ${item.judul_permintaan || '-'}`, String(item.id)));
    });
    pr.value = selected; renderList();
    if (pr.options.length === 1) list.textContent = 'Tidak ada PR yang memenuhi syarat untuk unit ini.';
  }
  unit.onchange = () => renderPr();
  pr.onchange = renderList;
  renderPr(initial ? String(initial.id) : '');
}
document.getElementById('btnCreatePo').addEventListener('click', (event) => bukaModalMultiPo('create', null, event.currentTarget));
document.getElementById('btnCancelPo').addEventListener('click', (event) => bukaModalMultiPo('cancel', null, event.currentTarget));

function bukaModalAksi(config, triggerButton) {
  if (!actionModal) return;
  activeActionContext = config;
  lastActionTrigger = triggerButton || null;
  isSubmittingActionModal = false;

  document.getElementById('actionModalNoPr').textContent = config.item.no_dokumen || '-';
  document.getElementById('actionModalUnit').textContent = config.item.unit_kerja || '-';
  document.getElementById('actionModalTitle').textContent = config.title;
  document.getElementById('actionModalSubtitle').textContent = config.subtitle || '';

  document.getElementById('multiPoSelector').hidden = !config.multiPo;
  if ((config.requireFiles || config.optionalFiles) && config.deptAttachmentKey) {
    actionUploadGroup.hidden = false;
    actionSlotPicker.setDepartment(config.deptAttachmentKey);
    actionUploadLabel.innerHTML = config.optionalFiles ? 'Lampiran PO (Opsional)' : `${escapeHtml(config.uploadLabel)} <span class="label-required">(Minimal Slot 1 Wajib)</span>`;
    actionUploadHint.textContent = config.uploadHint || 'Format didukung: PDF, PNG, JPG, JPEG (batas ukuran mengikuti keterangan tiap slot).';
  } else {
    actionUploadGroup.hidden = true;
    actionSlotPicker.clear();
  }

  if (config.requirePo) {
    actionPoFields.hidden = false;
    actionNomorPoInput.value = config.multiPo ? '' : (config.item.nomor_po || '');
    actionTanggalPoInput.value = config.multiPo ? getTodayIsoDate() : (config.item.tanggal_po || getTodayIsoDate());
  } else {
    actionPoFields.hidden = true;
    actionNomorPoInput.value = '';
    actionTanggalPoInput.value = '';
  }

  const maxCatatan = config.maxNoteLength || 300;
  actionCatatanInput.maxLength = maxCatatan;
  actionCatatanInput.value = '';
  actionCatatanInput.placeholder = config.notePlaceholder || 'Tulis keterangan atau catatan...';
  actionCatatanLabel.innerHTML = config.requireNote
    ? `${escapeHtml(config.noteLabel || 'Catatan')} <span class="label-required">(Wajib, maks. ${maxCatatan} karakter)</span>`
    : `${escapeHtml(config.noteLabel || 'Catatan (Opsional)')}`;

  btnConfirmActionModal.className = `btn-sm ${config.dangerButton ? 'btn-danger' : 'btn-green'}`;
  btnConfirmActionModal.textContent = config.confirmText || 'Simpan & Lanjutkan';
  btnConfirmActionModal.disabled = false;

  actionModal.hidden = false;
  document.body.classList.add('modal-open');
  if (config.requirePo) {
    actionNomorPoInput.focus();
  } else {
    actionCatatanInput.focus();
  }
}

function tutupModalAksi(force = false) {
  if (!actionModal || actionModal.hidden) return;
  if (isSubmittingActionModal && !force) return;
  activeActionContext = null;
  actionSlotPicker.clear();
  actionModal.hidden = true;
  if (historyModal?.hidden !== false) {
    document.body.classList.remove('modal-open');
  }
  if (lastActionTrigger && typeof lastActionTrigger.focus === 'function') {
    lastActionTrigger.focus();
  }
  lastActionTrigger = null;
}

document.getElementById('btnCloseActionModal')?.addEventListener('click', () => tutupModalAksi(false));
document.getElementById('btnCancelActionModal')?.addEventListener('click', () => tutupModalAksi(false));
actionModal?.addEventListener('click', (event) => {
  if (event.target === actionModal) tutupModalAksi(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (actionModal && !actionModal.hidden) {
    tutupModalAksi(false);
    return;
  }
  if (historyModal && !historyModal.hidden) {
    tutupModalRiwayat();
  }
});

actionModalForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!activeActionContext || isSubmittingActionModal) return;

  const ctx = activeActionContext;
  const catatanRaw = actionCatatanInput.value;
  const catatan = catatanRaw.trim();
  const maxLen = ctx.maxNoteLength || 300;

  if (ctx.requireNote && !catatan) {
    showToast(`${ctx.noteLabel || 'Catatan'} wajib diisi.`, 'error');
    actionCatatanInput.focus();
    return;
  }
  if (catatan.length > maxLen) {
    showToast(`${ctx.noteLabel || 'Catatan'} maksimal ${maxLen} karakter.`, 'error');
    return;
  }

  let nomorPo = '';
  let tanggalPo = '';
  if (ctx.requirePo) {
    nomorPo = actionNomorPoInput.value.trim();
    tanggalPo = actionTanggalPoInput.value.trim();
    if (!nomorPo || nomorPo === '-' || nomorPo.length > 100) {
      showToast('Nomor PO / Kontrak wajib diisi (maksimal 100 karakter).', 'error');
      actionNomorPoInput.focus();
      return;
    }
    if (!tanggalPo || !/^\d{4}-\d{2}-\d{2}$/.test(tanggalPo)) {
      showToast('Tanggal PO / Kontrak wajib diisi.', 'error');
      actionTanggalPoInput.focus();
      return;
    }
  }

  if (ctx.multiPo && !document.getElementById('poPr').value) {
    showToast('Pilih Nomor PR terlebih dahulu.', 'error');
    return;
  }
  if (ctx.multiPo === 'cancel' && !document.querySelector('#poList input:checked')) {
    showToast('Pilih minimal satu PO aktif.', 'error');
    return;
  }
  let selectedSlotEntries = ctx.optionalFiles ? actionSlotPicker.getEntries() : [];
  if (ctx.requireFiles) {
    const slotCheck = actionSlotPicker.validate();
    if (!slotCheck.valid) {
      showToast(slotCheck.message, 'error');
      return;
    }
    selectedSlotEntries = slotCheck.entries;
  }

  isSubmittingActionModal = true;
  const defaultBtnText = btnConfirmActionModal.textContent;
  btnConfirmActionModal.textContent = 'Memproses...';
  btnConfirmActionModal.disabled = true;

  try {
    const ok = await ctx.onSubmit({
      catatan,
      files: selectedSlotEntries,
      nomorPo,
      tanggalPo
    });
    if (ok) {
      isSubmittingActionModal = false;
      tutupModalAksi(true);
    } else {
      isSubmittingActionModal = false;
      btnConfirmActionModal.textContent = defaultBtnText;
      btnConfirmActionModal.disabled = false;
    }
  } catch (err) {
    console.error('Terjadi kesalahan saat memproses aksi tahapan:', err);
    showToast('Terjadi kesalahan saat memproses aksi. Silakan coba lagi.', 'error');
    isSubmittingActionModal = false;
    btnConfirmActionModal.textContent = defaultBtnText;
    btnConfirmActionModal.disabled = false;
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
      if (!bolehAksiKabag(item) || getTahapKode(item) !== 2) {
        showToast('Pengajuan ini bukan antrean tahap penerimaan Kabag Anda.', 'error');
        return;
      }
      const namaKabag = namaKabagDokumen(item);
      bukaModalAksi({
        item,
        title: `Terima & Proses Pengajuan (${namaKabag})`,
        subtitle: 'Pengajuan akan masuk ke tahap verifikasi Kabag sebelum diteruskan ke Tim HPS.',
        noteLabel: 'Catatan Penerimaan',
        notePlaceholder: 'Contoh: Dokumen PR & KAK diterima untuk diperiksa Kabag...',
        requireNote: false,
        maxNoteLength: 300,
        confirmText: 'Terima & Proses',
        onSubmit: ({ catatan }) => prosesTahap({
          id: item.id,
          tahapBaru: 3,
          statusBaru: `Diterima ${namaKabag} (Proses Verifikasi & KAK)`,
          picBaru: namaKabag,
          tahapNamaLog: namaKabag,
          keteranganLog: `Pengajuan diterima untuk pembuatan KAK dan spek teknis (${namaKabag})`,
          isRevisi: false,
          catatan,
          successMessage: `Pengajuan berhasil diterima ${namaKabag}.`
        })
      }, button);
      break;
    }
    case 'reject-kabag': {
      if (!bolehAksiKabag(item) || ![2, 3].includes(getTahapKode(item))) {
        showToast('Pengajuan ini bukan antrean divisi Kabag Anda.', 'error');
        return;
      }
      const namaKabag = namaKabagDokumen(item);
      bukaModalAksi({
        item,
        title: `Tolak / Kembalikan ke Unit (${namaKabag})`,
        subtitle: 'Pengajuan akan dikembalikan ke unit pemohon untuk diperbaiki.',
        noteLabel: 'Alasan Penolakan / Revisi',
        notePlaceholder: 'Tuliskan bagian dokumen PR / spesifikasi yang perlu diperbaiki...',
        requireNote: true,
        maxNoteLength: 250,
        dangerButton: true,
        confirmText: 'Kembalikan ke Unit',
        onSubmit: ({ catatan }) => {
          const ringkasAlasan = catatan.replace(/\s+/g, ' ').trim();
          return prosesTahap({
            id: item.id,
            tahapBaru: 1,
            statusBaru: `Dikembalikan ${namaKabag}: ${ringkasAlasan}`,
            picBaru: item.unit_kerja || 'PIC Unit',
            tahapNamaLog: namaKabag,
            keteranganLog: `Pengajuan ditolak dan dikembalikan kepada unit oleh ${namaKabag}`,
            isRevisi: true,
            catatan,
            successMessage: 'Pengajuan berhasil dikembalikan ke unit untuk revisi.'
          });
        }
      }, button);
      break;
    }
    case 'update-kabag': {
      if (!bolehAksiKabag(item) || getTahapKode(item) !== 3) {
        showToast('Pengajuan ini bukan antrean aktif divisi Kabag Anda.', 'error');
        return;
      }
      const namaKabag = namaKabagDokumen(item);
      bukaModalAksi({
        item,
        title: `Update Progres ${namaKabag}`,
        subtitle: 'Catat perkembangan verifikasi tanpa memindahkan tahapan.',
        noteLabel: `Catatan Progres ${namaKabag}`,
        notePlaceholder: 'Contoh: Menunggu tanda tangan disposisi RH Ops...',
        requireNote: true,
        maxNoteLength: 300,
        confirmText: 'Simpan Progres',
        onSubmit: ({ catatan }) => updateProgres(item.id, 'kabag', catatan)
      }, button);
      break;
    }
    case 'complete-kak': {
      if (!bolehAksiKabag(item) || getTahapKode(item) !== 3) {
        showToast('Pengajuan ini bukan antrean verifikasi Kabag Anda.', 'error');
        return;
      }
      const namaKabag = namaKabagDokumen(item);
      bukaModalAksi({
        item,
        title: `Verifikasi Selesai & Teruskan ke Tim HPS (${namaKabag})`,
        subtitle: 'Unggah Disposisi Kabag serta lampiran KAK / Spesifikasi Teknis & BOQ pada slot di bawah sebelum diteruskan ke Tim HPS.',
        requireFiles: true,
        deptAttachmentKey: 'kabag',
        uploadLabel: `Lampiran Verifikasi ${namaKabag}`,
        uploadHint: 'Format didukung: PDF, PNG, JPG, JPEG (batas ukuran mengikuti keterangan tiap slot).',
        noteLabel: 'Catatan Disposisi Kabag',
        notePlaceholder: 'Contoh: KAK & spesifikasi disetujui Kabag, lanjut proses HPS...',
        requireNote: false,
        maxNoteLength: 300,
        confirmText: 'Setujui & Kirim ke Tim HPS',
        onSubmit: ({ catatan, files }) => prosesTahap({
          id: item.id,
          tahapBaru: 4,
          statusBaru: `Disetujui ${namaKabag}, diteruskan ke Bagian HPS`,
          picBaru: 'Bagian HPS',
          tahapNamaLog: namaKabag,
          keteranganLog: `KAK dan spek teknis telah selesai oleh ${namaKabag} dan diteruskan ke Bagian HPS`,
          isRevisi: false,
          catatan,
          files,
          deptAttachmentKey: 'kabag',
          successMessage: `Persetujuan ${namaKabag} beserta lampiran berhasil disimpan dan diteruskan ke Tim HPS.`
        })
      }, button);
      break;
    }
    case 'update-hps':
      if (currentProfile?.role !== 'hps' || getTahapKode(item) !== 4) {
        showToast('Hanya Tim HPS yang dapat memperbarui progres pada tahap HPS.', 'error');
        return;
      }
      bukaModalAksi({
        item,
        title: 'Update Progres Tim HPS',
        subtitle: 'Catat progres perbandingan vendor / harga (tidak me-reset perhitungan SLA 3 hari).',
        noteLabel: 'Catatan Progres HPS',
        notePlaceholder: 'Contoh: Sedang meminta penawaran pembanding dari 3 vendor...',
        requireNote: true,
        maxNoteLength: 300,
        confirmText: 'Simpan Progres HPS',
        onSubmit: ({ catatan }) => updateProgres(item.id, 'hps', catatan)
      }, button);
      break;
    case 'forward-procurement':
      if (currentProfile?.role !== 'hps' || getTahapKode(item) !== 4) {
        showToast('Hanya Tim HPS yang dapat meneruskan pengajuan pada tahap HPS.', 'error');
        return;
      }
      bukaModalAksi({
        item,
        title: 'Verifikasi Harga Selesai & Teruskan ke Tim Pengadaan',
        subtitle: 'Unggah dokumen BA HPS dan lampiran verifikasi harga pada slot di bawah.',
        requireFiles: true,
        deptAttachmentKey: 'hps',
        uploadLabel: 'Lampiran Verifikasi Harga (Tim HPS)',
        uploadHint: 'Format didukung: PDF, PNG, JPG, JPEG (batas ukuran mengikuti keterangan tiap slot).',
        noteLabel: 'Catatan Tim HPS',
        notePlaceholder: 'Contoh: BA HPS selesai diverifikasi, siap proses penerbitan PO / Kontrak...',
        requireNote: false,
        maxNoteLength: 300,
        confirmText: 'Simpan BA HPS & Teruskan',
        onSubmit: ({ catatan, files }) => prosesTahap({
          id: item.id,
          tahapBaru: 5,
          statusBaru: 'Verifikasi harga HPS selesai, diteruskan ke Tim Pengadaan',
          picBaru: 'Tim Pengadaan',
          tahapNamaLog: 'Bagian HPS',
          keteranganLog: 'Verifikasi harga HPS selesai dan dokumen diteruskan ke Tim Pengadaan',
          isRevisi: false,
          catatan,
          files,
          deptAttachmentKey: 'hps',
          successMessage: 'BA HPS berhasil diarsipkan dan pengajuan diteruskan ke Tim Pengadaan.'
        })
      }, button);
      break;
    case 'revise-spec':
      if (currentProfile?.role !== 'hps' || getTahapKode(item) !== 4) {
        showToast('Hanya Tim HPS yang dapat meminta revisi spesifikasi pada tahap HPS.', 'error');
        return;
      }
      bukaModalAksi({
        item,
        title: 'Kembalikan Revisi Spesifikasi ke Unit',
        subtitle: 'Pengajuan akan dikembalikan ke unit pemohon untuk perbaikan spesifikasi / BOQ.',
        noteLabel: 'Alasan Revisi Spesifikasi',
        notePlaceholder: 'Jelaskan detail spesifikasi atau satuan BOQ yang harus diperbaiki unit...',
        requireNote: true,
        maxNoteLength: 250,
        dangerButton: true,
        confirmText: 'Kembalikan ke Unit',
        onSubmit: ({ catatan }) => {
          const ringkasAlasan = catatan.replace(/\s+/g, ' ').trim();
          return prosesTahap({
            id: item.id,
            tahapBaru: 1,
            statusBaru: `Dikembalikan HPS: ${ringkasAlasan}`,
            picBaru: item.unit_kerja || 'PIC Unit',
            tahapNamaLog: 'Bagian HPS',
            keteranganLog: 'Dokumen dikembalikan agar spesifikasi teknis diperbaiki',
            isRevisi: true,
            catatan,
            successMessage: 'Pengajuan berhasil dikembalikan ke unit untuk revisi spesifikasi.'
          });
        }
      }, button);
      break;
    case 'update-procurement':
      if (currentProfile?.role !== 'pengadaan' || getTahapKode(item) !== 5) {
        showToast('Hanya Tim Pengadaan yang dapat memperbarui progres pada tahap pengadaan.', 'error');
        return;
      }
      bukaModalAksi({
        item,
        title: 'Update Progres Tim Pengadaan',
        subtitle: 'Catat perkembangan negosiasi vendor atau proses penyusunan PO / Kontrak.',
        noteLabel: 'Catatan Progres Pengadaan',
        notePlaceholder: 'Contoh: Proses negosiasi akhir dan pembuatan draft PO...',
        requireNote: true,
        maxNoteLength: 300,
        confirmText: 'Simpan Progres Pengadaan',
        onSubmit: ({ catatan }) => updateProgres(item.id, 'pengadaan', catatan)
      }, button);
      break;
    case 'complete':
      if (currentProfile?.role !== 'pengadaan' || getTahapKode(item) !== 5) {
        showToast('Hanya Tim Pengadaan yang dapat melakukan closing PO / Kontrak pada tahap pengadaan.', 'error');
        return;
      }
      bukaModalAksi({
        item,
        title: 'Closing Pengadaan — Terbit PO / Kontrak',
        subtitle: 'Isi Nomor & Tanggal PO / Kontrak serta unggah dokumen pada slot lampiran Tim Pengadaan.',
        requirePo: true,
        requireFiles: true,
        deptAttachmentKey: 'pengadaan',
        uploadLabel: 'Lampiran Closing PO / Kontrak (Tim Pengadaan)',
        uploadHint: 'Format didukung: PDF, PNG, JPG, JPEG (batas ukuran mengikuti keterangan tiap slot).',
        noteLabel: 'Catatan Closing',
        notePlaceholder: 'Contoh: PO telah diterbitkan dan dikirimkan kepada vendor terpilih...',
        requireNote: false,
        maxNoteLength: 300,
        confirmText: 'Terbitkan PO / Kontrak & Selesai',
        onSubmit: ({ catatan, files, nomorPo, tanggalPo }) => prosesTahap({
          id: item.id,
          tahapBaru: 6,
          statusBaru: 'Selesai (PO / Kontrak Terbit)',
          picBaru: 'Selesai',
          tahapNamaLog: 'Tim Pengadaan',
          keteranganLog: `Selesai (PO / Kontrak Terbit) — No. PO/Kontrak: ${nomorPo}`,
          isRevisi: false,
          catatan: catatan || `PO / Kontrak Nomor ${nomorPo} diterbitkan pada ${formatTanggalSingkat(tanggalPo)}.`,
          files,
          deptAttachmentKey: 'pengadaan',
          nomorPo,
          tanggalPo,
          successMessage: `Pengadaan resmi selesai. Nomor PO / Kontrak "${nomorPo}" berhasil diterbitkan.`
        })
      }, button);
      break;
    case 'cancel-po':
      bukaModalMultiPo('cancel', item, button);
      break;
    case 'create-new-po':
      bukaModalMultiPo('create', item, button);
      break;
    default:
      break;
  }
});

function clearPrError() {
  document.getElementById('prFormatError').textContent = '';
  document.getElementById('noDokumen').removeAttribute('aria-invalid');
}

document.getElementById('noDokumen').addEventListener('input', clearPrError);
document.getElementById('unitKerja').addEventListener('change', clearPrError);

// 4. Form Pengajuan Baru & Mode Revisi oleh USER / PIC Unit
document.getElementById('formPengajuan').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isSubmittingPengajuan || isLoadingRevision) return;
  if (currentProfile?.role !== 'user') {
    showToast('Hanya akun pemohon unit yang dapat mengirim pengajuan PR.', 'error');
    return;
  }
  const btn = document.getElementById('btnKirimPengajuan');
  const rawNoPr = document.getElementById('noDokumen').value.trim();
  const unitKerja = document.getElementById('unitKerja').value.trim();
  const kabagTujuan = document.getElementById('kabagTujuan').value.trim();
  const judul = document.getElementById('judulPermintaan').value.trim();
  const deskripsi = document.getElementById('deskripsiBarang').value.trim();
  const catatan = document.getElementById('catatanAwal').value.trim();

  if (
    !rawNoPr || rawNoPr.length > 50
    || !isValidUnitKerja(unitKerja)
    || !isValidKabagTujuan(kabagTujuan)
    || !judul || judul.length > 150
    || !deskripsi || deskripsi.length > 1000
    || catatan.length > 500
  ) {
    showToast('Periksa kembali isian. Pastikan Unit Kerja dan Tujuan Kabag valid serta batas karakter sesuai (Nomor PR 50, nama barang 150, deskripsi 1.000, catatan 500).', 'error');
    return;
  }

  const revisionId = editingRevisionId;
  const isRevision = revisionId !== null;
  const revisionItem = isRevision
    ? permintaanData.find((item) => String(item.id) === revisionId)
    : null;

  if (isRevision && !revisionItem) {
    showToast('Data revisi tidak ditemukan. Muat ulang halaman dan coba lagi.', 'error');
    return;
  }

  // Validasi Nomor PR dan kecocokan unit akun login.
  const { kodeUnit: kodeUnitAkun, unitName: unitAkunTerdaftar } = resolveAccountUnitInfo(currentProfile);
  if (!isRevision && unitAkunTerdaftar && isValidUnitKerja(unitAkunTerdaftar) && unitKerja !== unitAkunTerdaftar) {
    showToast(`Unit Kerja yang dipilih ("${unitKerja}") tidak sesuai dengan unit akun Anda ("${unitAkunTerdaftar}").`, 'error');
    document.getElementById('unitKerja').focus();
    return;
  }

  const originalRevisionNo = isRevision ? String(revisionItem.no_dokumen || '').trim().toUpperCase() : '';
  const shouldValidatePrFormat = !isRevision
    || rawNoPr.toUpperCase() !== originalRevisionNo
    || originalRevisionNo.includes('/');

  let noDok = rawNoPr.toUpperCase();
  if (shouldValidatePrFormat) {
    const kodeUnitDipilih = unitKerja === unitAkunTerdaftar || !unitAkunTerdaftar
      ? (kodeUnitAkun || UNIT_PR_CODES[unitKerja])
      : UNIT_PR_CODES[unitKerja];
    let prCheck = validateNomorPr(rawNoPr, kodeUnitDipilih);
    if (!prCheck.valid && unitKerja === 'Kebun Workshop') {
      const workshopCheck = validateNomorPr(rawNoPr, 'WCT-WHS');
      if (workshopCheck.valid) prCheck = workshopCheck;
    }
    if (!prCheck.valid) {
      document.getElementById('prFormatError').textContent = prCheck.message;
      document.getElementById('noDokumen').setAttribute('aria-invalid', 'true');
      showToast(prCheck.message, 'error');
      document.getElementById('noDokumen').focus();
      return;
    }
    noDok = prCheck.normalized;
  }
  clearPrError();

  // Validasi 3 slot lampiran User (minimal Slot 1 / minimal 1 file wajib terisi)
  const slotValidation = userSlotPicker.validate();
  if (!slotValidation.valid) {
    showToast(slotValidation.message, 'error');
    return;
  }
  const selectedSlotEntries = slotValidation.entries;

  const namaKabagTujuan = labelKabag(kabagTujuan);

  isSubmittingPengajuan = true;
  btn.textContent = 'Mengunggah & Mengirim...';
  btn.disabled = true;

  const resetSubmitButton = () => {
    btn.textContent = isRevision
      ? 'Simpan Perbaikan & Kirim Ulang ke Kabag Tujuan'
      : 'Kirim ke Kabag Tujuan';
    btn.disabled = false;
  };

  try {
    // Cek duplikasi Nomor PR (case-insensitive)
    const escapedNoDok = noDok.replace(/[\\%_]/g, '\\$&');
    let checkQuery = db
      .from('permintaan_barang')
      .select('id,no_dokumen,daftar_po')
      .ilike('no_dokumen', escapedNoDok);
    if (isRevision) {
      checkQuery = checkQuery.neq('id', revisionId);
    }
    const { data: existingDocs, error: checkError } = await checkQuery.limit(10);

    if (checkError) {
      console.error('Gagal memeriksa duplikasi Nomor PR:', checkError);
      showToast('Gagal memeriksa ketersediaan Nomor PR. Silakan coba lagi.', 'error');
      resetSubmitButton();
      return;
    }

    const isDuplicate = (existingDocs || []).some(
      (row) => (!isRevision || String(row.id) !== String(revisionId))
        && String(row.no_dokumen || '').trim().toLocaleLowerCase('id') === noDok.toLocaleLowerCase('id')
    );

    if (isDuplicate) {
      showToast(`Nomor PR "${noDok}" sudah pernah terdaftar. Gunakan Nomor PR lain.`, 'error');
      resetSubmitButton();
      return;
    }

    const uploadResult = await unggahLampiranDepartemen(selectedSlotEntries, 'user');
    if (!uploadResult.ok) {
      showToast(uploadResult.message, 'error');
      resetSubmitButton();
      return;
    }

    const uploadedUserFiles = uploadResult.items;
    const primaryFileUrl = uploadedUserFiles[0]?.url || (isRevision ? revisionItem.file_kak_url || null : null);

    if (isRevision) {
      const existingArsip = normalizeLampiranTahapan(revisionItem);
      const updatedLampiranTahapan = {
        ...existingArsip,
        user: [...existingArsip.user, ...uploadedUserFiles]
      };
      const statusBaru = `Perbaikan dikirim ulang, menunggu verifikasi ${namaKabagTujuan}`;
      const { data: updatedRevision, error: updateError } = await db
        .from('permintaan_barang')
        .update({
          no_dokumen: noDok,
          unit_kerja: unitKerja,
          kabag_tujuan: kabagTujuan,
          judul_permintaan: judul,
          deskripsi_barang: deskripsi,
          file_kak_url: primaryFileUrl,
          lampiran_tahapan: updatedLampiranTahapan,
          tahap_kode: 2,
          is_revisi: false,
          status_saat_ini: statusBaru,
          pic_saat_ini: namaKabagTujuan,
          updated_at: new Date().toISOString()
        })
        .eq('id', revisionId)
        .select('id');

      if (updateError || !updatedRevision || updatedRevision.length === 0) {
        await hapusLampiranYatim(uploadedUserFiles);
        if (updateError) {
          console.error('Gagal menyimpan perbaikan pengajuan:', updateError);
        } else {
          console.error('Update perbaikan tidak mengembalikan baris permintaan.');
        }
        showToast('Perbaikan ditolak atau tidak tersimpan. Periksa akses Anda lalu coba lagi.', 'error');
        resetSubmitButton();
        return;
      }

      const { error: logError } = await db.from('tracking_logs').insert([{
        permintaan_id: revisionId,
        tahap_nama: `PIC Unit (${unitKerja})`,
        keterangan: statusBaru,
        catatan: catatan || deskripsi,
        lampiran: uploadedUserFiles,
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
        showToast(`Perbaikan Nomor PR ${noDok} berhasil disimpan dan dikirim ulang ke ${namaKabagTujuan}.`);
      }

      keluarModeRevisi();
      await muatDataPermintaan();
      return;
    }

    const lampiranAwal = {
      user: uploadedUserFiles,
      kabag: [],
      hps: [],
      pengadaan: []
    };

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
        file_kak_url: primaryFileUrl,
        lampiran_tahapan: lampiranAwal,
        tahap_kode: 2,
        status_saat_ini: statusAwal,
        pic_saat_ini: namaKabagTujuan,
        is_revisi: false
      }])
      .select('id')
      .single();

    if (insertError || !newDoc?.id) {
      await hapusLampiranYatim(uploadedUserFiles);
      if (insertError) {
        console.error('Gagal menyimpan pengajuan:', insertError);
      } else {
        console.error('Pengajuan tersimpan tanpa ID permintaan yang dapat digunakan.');
      }
      showToast('Pengajuan gagal disimpan. Silakan coba lagi.', 'error');
      resetSubmitButton();
      return;
    }

    const { error: logError } = await db.from('tracking_logs').insert([{
      permintaan_id: newDoc.id,
      tahap_nama: `PIC Unit (${unitKerja})`,
      keterangan: `Permintaan barang dikirim ke ${namaKabagTujuan} (${statusAwal})`,
      catatan: catatan || deskripsi,
      lampiran: uploadedUserFiles,
      updated_by: currentUser.id
    }]);

    if (logError) {
      console.error('Pengajuan tersimpan, tetapi tracking log gagal disimpan:', logError);
      showToast('Pengajuan tersimpan, tetapi riwayat belum berhasil dicatat. Hubungi administrator.', 'error');
    } else {
      showToast(`Pengajuan Nomor PR ${noDok} (${unitKerja}) berhasil dikirim ke ${namaKabagTujuan}.`);
    }

    document.getElementById('formPengajuan').reset();
    userSlotPicker.clear();
    terapkanPetunjukKodeUnitUser();
    btn.textContent = 'Kirim ke Kabag Tujuan';
    btn.disabled = false;
    await muatDataPermintaan();
  } catch (err) {
    console.error('Terjadi kesalahan saat mengirim pengajuan PR:', err);
    showToast('Terjadi gangguan jaringan saat mengirim pengajuan. Silakan coba lagi.', 'error');
    resetSubmitButton();
  } finally {
    isSubmittingPengajuan = false;
  }
});

// 5. Fungsi Update Tahap Departemen (dengan dukungan multi-file arsip & closing PO/Kontrak)
async function prosesTahap({
  id,
  tahapBaru,
  statusBaru,
  picBaru,
  tahapNamaLog,
  keteranganLog,
  isRevisi,
  catatan = '',
  files = [],
  deptAttachmentKey = '',
  nomorPo = '',
  tanggalPo = '',
  successMessage = ''
}) {
  const item = permintaanData.find((row) => String(row.id) === String(id));
  if (!item) {
    showToast('Data permintaan tidak ditemukan. Muat ulang halaman dan coba lagi.', 'error');
    return false;
  }

  const tahapSaatIni = getTahapKode(item);
  if (tahapBaru === 6 && (currentProfile?.role !== 'pengadaan' || tahapSaatIni !== 5)) {
    showToast('Hanya Tim Pengadaan yang dapat menerbitkan PO / Kontrak pada tahap pengadaan.', 'error');
    return false;
  }
  if (tahapBaru === 5 && (currentProfile?.role !== 'hps' || tahapSaatIni !== 4)) {
    showToast('Hanya Tim HPS yang dapat meneruskan pengajuan ke Tim Pengadaan.', 'error');
    return false;
  }
  if (tahapBaru === 3 && (!bolehAksiKabag(item) || tahapSaatIni !== 2)) {
    showToast('Anda tidak memiliki akses untuk menerima pengajuan ini.', 'error');
    return false;
  }
  if (tahapBaru === 4 && (!bolehAksiKabag(item) || tahapSaatIni !== 3)) {
    showToast('Anda tidak memiliki akses untuk menyetujui pengajuan dokumen ini.', 'error');
    return false;
  }
  if (tahapBaru === 1) {
    const bolehTolakKabag = [2, 3].includes(tahapSaatIni) && bolehAksiKabag(item);
    const bolehTolakHps = tahapSaatIni === 4 && currentProfile?.role === 'hps';
    if (!bolehTolakKabag && !bolehTolakHps) {
      showToast('Anda tidak memiliki akses untuk mengembalikan pengajuan ini.', 'error');
      return false;
    }
  }

  if (tahapBaru === 6 && getDaftarPo(item).some((po) => String(po.nomor_po || '').trim().toUpperCase() === String(nomorPo).trim().toUpperCase())) {
    showToast('Nomor PO sudah pernah terdaftar pada PR ini.', 'error');
    return false;
  }
  const lockKey = String(id);
  if (processingPermintaan.has(lockKey)) return false;
  processingPermintaan.add(lockKey);

  try {
    let uploadedStageFiles = [];
    if (files.length > 0 && deptAttachmentKey) {
      const uploadRes = await unggahLampiranDepartemen(files, deptAttachmentKey);
      if (!uploadRes.ok) {
        showToast(uploadRes.message, 'error');
        return false;
      }
      uploadedStageFiles = uploadRes.items;
    }

    const updatePayload = {
      tahap_kode: tahapBaru,
      status_saat_ini: statusBaru,
      pic_saat_ini: picBaru,
      is_revisi: isRevisi,
      updated_at: new Date().toISOString()
    };

    if (uploadedStageFiles.length > 0 && deptAttachmentKey) {
      const arsipSaatIni = normalizeLampiranTahapan(item);
      updatePayload.lampiran_tahapan = {
        ...arsipSaatIni,
        [deptAttachmentKey]: [...(arsipSaatIni[deptAttachmentKey] || []), ...uploadedStageFiles]
      };
    }

    if (tahapBaru === 6 && nomorPo) {
      updatePayload.daftar_po = [...getDaftarPo(item), { nomor_po: nomorPo, tanggal_po: tanggalPo, status: 'aktif', alasan_batal: null, created_at: new Date().toISOString(), dibatalkan_at: null }];
      updatePayload.nomor_po = updatePayload.daftar_po.filter((po) => po.status === 'aktif').map((po) => po.nomor_po).join(', ');
      updatePayload.tanggal_po = tanggalPo || null;
    }

    let updateQuery = db.from('permintaan_barang').update(updatePayload).eq('id', id);
    if (tahapBaru === 6 && item.updated_at) updateQuery = updateQuery.eq('updated_at', item.updated_at);
    const { data: updatedRows, error } = await updateQuery.select('id');

    if (error || !updatedRows || updatedRows.length === 0) {
      await hapusLampiranYatim(uploadedStageFiles);
      if (error) {
        console.error('Gagal memperbarui status permintaan:', error);
      } else {
        console.error('Update status tidak mengembalikan baris permintaan.');
      }
      showToast('Perubahan ditolak atau tidak tersimpan. Periksa akses Anda lalu coba lagi.', 'error');
      return false;
    }

    const logPayload = {
      permintaan_id: id,
      tahap_nama: tahapNamaLog,
      keterangan: keteranganLog,
      catatan: catatan,
      updated_by: currentUser.id
    };
    if (uploadedStageFiles.length > 0) {
      logPayload.lampiran = uploadedStageFiles;
    }

    const { error: logError } = await db.from('tracking_logs').insert([logPayload]);

    if (logError) {
      console.error('Status diperbarui, tetapi tracking log gagal disimpan:', logError);
      showToast('Status diperbarui, tetapi riwayat belum berhasil dicatat. Hubungi administrator.', 'error');
    }

    const notificationSent = await kirimNotifikasiEmail(id, statusBaru, picBaru, catatan);
    if (!notificationSent) {
      showToast('Status tersimpan, tetapi notifikasi email gagal dikirim.', 'error');
    } else if (!logError) {
      showToast(successMessage || 'Status pengajuan berhasil diperbarui.');
    }

    await muatDataPermintaan();
    return true;
  } finally {
    processingPermintaan.delete(lockKey);
  }
}

// 6. Catatan progres berulang untuk Kabag, HPS, dan Tim Pengadaan.
async function updateProgres(id, tim, catatanProgres) {
  const lockKey = String(id);
  if (processingPermintaan.has(lockKey)) return false;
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
      showToast('Anda tidak memiliki akses untuk memperbarui progres pengajuan ini.', 'error');
      return false;
    }

    const tahap = item ? getTahapKode(item) : 0;
    if (!item || tahap !== timConfig.expectedStage) {
      showToast('Tahap permintaan sudah berubah. Muat ulang data sebelum memperbarui progres.', 'error');
      return false;
    }

    const { namaTim, tahapNama } = timConfig;
    const statusFinal = String(catatanProgres || '').trim();
    if (!statusFinal || statusFinal.length > 300) {
      showToast('Catatan progres wajib diisi (maksimal 300 karakter).', 'error');
      return false;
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
      return false;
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
    return true;
  } finally {
    processingPermintaan.delete(lockKey);
  }
}

// 7a. Batalkan PO (role pengadaan, tahap 6 → 7)
// Dokumen PR, lampiran_tahapan, dan semua arsip tetap dipertahankan.
async function batalkanPo(item, alasanPembatalan, selected) {
  if (currentProfile?.role !== 'pengadaan' || !String(alasanPembatalan || '').trim() || !Array.isArray(selected) || !selected.length) return false;
  const lockKey = String(item.id);
  if (processingPermintaan.has(lockKey)) return false;
  processingPermintaan.add(lockKey);
  try {
    const now = new Date().toISOString();
    const original = getDaftarPo(item);
    const names = original.filter((po, index) => selected.includes(String(index)) && po.status === 'aktif').map((po) => po.nomor_po);
    if (!names.length || names.length !== selected.length) {
      showToast('Pilihan PO tidak valid.', 'error');
      return false;
    }
    const daftar = original.map((po, index) => selected.includes(String(index)) && po.status === 'aktif'
      ? { ...po, status: 'dibatalkan', alasan_batal: alasanPembatalan, dibatalkan_at: now } : po);
    const aktif = daftar.filter((po) => po.status === 'aktif').map((po) => po.nomor_po);
    let query = db.from('permintaan_barang').update({
      daftar_po: daftar, nomor_po: aktif.join(', '), tahap_kode: aktif.length ? 6 : 7,
      status_saat_ini: aktif.length ? 'Selesai (PO / Kontrak Terbit)' : 'PO Dibatalkan',
      pic_saat_ini: aktif.length ? 'Selesai' : 'Tim Pengadaan', is_revisi: false, updated_at: now
    }).eq('id', item.id);
    if (item.updated_at) query = query.eq('updated_at', item.updated_at);
    const { data, error } = await query.select('id');
    if (error || !data?.length) {
      showToast('Data berubah atau pembatalan gagal. Muat ulang dan coba lagi.', 'error');
      await muatDataPermintaan();
      return false;
    }
    const { error: logError } = await db.from('tracking_logs').insert([{
      permintaan_id: item.id, tahap_nama: 'Tim Pengadaan',
      keterangan: `PO dibatalkan untuk PR ${item.no_dokumen || '-'}: ${names.join(', ')}. Alasan: ${alasanPembatalan}`,
      catatan: alasanPembatalan, updated_by: currentUser.id
    }]);
    if (logError) showToast('PO dibatalkan, tetapi riwayat gagal dicatat. Hubungi administrator.', 'error');
    else showToast('PO terpilih berhasil dibatalkan.');
    await muatDataPermintaan();
    return true;
  } finally {
    processingPermintaan.delete(lockKey);
  }
}

// 7b. Create PO Baru dari dokumen PR yang sudah ada (role pengadaan, tahap 6 atau 7 → 6)
// Tidak membuat baris baru; hanya update nomor_po + status pada record yang sama.
// Lampiran PR lama (user/kabag/hps/pengadaan) tetap dipertahankan; PO baru dapat menambah lampiran opsional.
async function buatPoBaruDariPrLama(item, nomorPoBaruRaw, tanggalPo, catatan, files) {
  if (currentProfile?.role !== 'pengadaan') {
    showToast('Hanya Tim Pengadaan yang dapat menerbitkan PO baru.', 'error');
    return false;
  }
  const tahapItem = getTahapKode(item);
  if (![5, 6, 7].includes(tahapItem)) {
    showToast('Create PO Baru hanya tersedia pada tahap pengadaan, PO terbit, atau PO dibatalkan.', 'error');
    return false;
  }

  const nomorPoBaru = String(nomorPoBaruRaw || '').trim();
  if (!nomorPoBaru || nomorPoBaru === '-' || nomorPoBaru.length > 100) {
    showToast('Nomor PO Baru wajib diisi (maksimal 100 karakter).', 'error');
    return false;
  }
  if (!tanggalPo || !/^\d{4}-\d{2}-\d{2}$/.test(tanggalPo)) {
    showToast('Tanggal PO Baru wajib diisi.', 'error');
    return false;
  }

  if (getDaftarPo(item).some((po) => String(po.nomor_po || '').trim().toUpperCase() === nomorPoBaru.toUpperCase())) {
    showToast('Nomor PO Baru sudah pernah terdaftar pada PR ini.', 'error');
    return false;
  }

  const lockKey = String(item.id);
  if (processingPermintaan.has(lockKey)) return false;
  processingPermintaan.add(lockKey);

  try {
    let uploadedNewPoFiles = [];
    if (Array.isArray(files) && files.length > 0) {
      const uploadRes = await unggahLampiranDepartemen(files, 'pengadaan');
      if (!uploadRes.ok) {
        showToast(uploadRes.message, 'error');
        return false;
      }
      uploadedNewPoFiles = uploadRes.items;
    }

    const updatePayload = {
      tahap_kode: 6,
      status_saat_ini: 'Selesai (PO / Kontrak Terbit)',
      pic_saat_ini: 'Selesai',
      is_revisi: false,
      daftar_po: [...getDaftarPo(item), { nomor_po: nomorPoBaru, tanggal_po: tanggalPo, status: 'aktif', alasan_batal: null, created_at: new Date().toISOString(), dibatalkan_at: null }],
      nomor_po: [...getDaftarPo(item).filter((po) => po.status === 'aktif').map((po) => po.nomor_po), nomorPoBaru].join(', '),
      tanggal_po: tanggalPo || null,
      updated_at: new Date().toISOString()
    };

    if (uploadedNewPoFiles.length > 0) {
      const arsipSaatIni = normalizeLampiranTahapan(item);
      updatePayload.lampiran_tahapan = {
        ...arsipSaatIni,
        pengadaan: [...(arsipSaatIni.pengadaan || []), ...uploadedNewPoFiles]
      };
    }

    let updateQuery = db.from('permintaan_barang').update(updatePayload).eq('id', item.id);
    if (item.updated_at) updateQuery = updateQuery.eq('updated_at', item.updated_at);
    const { data: updatedRows, error } = await updateQuery.select('id');

    if (error || !updatedRows || updatedRows.length === 0) {
      await hapusLampiranYatim(uploadedNewPoFiles);
      if (error) console.error('Gagal menerbitkan PO baru:', error);
      showToast('Data berubah atau penerbitan PO gagal. Muat ulang data dan coba lagi.', 'error');
      await muatDataPermintaan();
      return false;
    }

    const keteranganLog = `PO Baru diterbitkan untuk PR ${item.no_dokumen || '-'} — No. PO: ${nomorPoBaru}`;

    const logPayload = {
      permintaan_id: item.id,
      tahap_nama: 'Tim Pengadaan',
      keterangan: keteranganLog,
      catatan: catatan || `PO Baru Nomor ${nomorPoBaru} diterbitkan pada ${formatTanggalSingkat(tanggalPo)}.`,
      updated_by: currentUser.id
    };
    if (uploadedNewPoFiles.length > 0) {
      logPayload.lampiran = uploadedNewPoFiles;
    }

    const { error: logError } = await db.from('tracking_logs').insert([logPayload]);

    if (logError) {
      console.error('PO baru diterbitkan, tetapi tracking log gagal disimpan:', logError);
      showToast('PO baru diterbitkan, tetapi riwayat belum berhasil dicatat. Hubungi administrator.', 'error');
    } else {
      showToast(`PO Baru "${nomorPoBaru}" berhasil diterbitkan dan pengadaan ditandai selesai.`);
    }

    await muatDataPermintaan();
    return true;
  } finally {
    processingPermintaan.delete(lockKey);
  }
}

// 7. Logout
document.getElementById('btnLogout').addEventListener('click', async () => {
  try {
    const { error } = await db.auth.signOut();
    if (error) {
      console.error('Gagal mengakhiri sesi pengguna:', error);
      alert('Keluar gagal. Silakan coba lagi.');
      return;
    }
    window.location.href = 'login.html';
  } catch (err) {
    console.error('Gangguan jaringan saat keluar sesi:', err);
    alert('Gagal terhubung ke server. Periksa koneksi internet lalu coba lagi.');
  }
});

initDashboard();
})();

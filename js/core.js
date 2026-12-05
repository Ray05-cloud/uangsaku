/**
 * ============================================================================
 * CORE LOGIC PENGELOLAAN KEUANGAN (VANILLA JS + LOCALSTORAGE)
 * Siap dihubungkan ke tampilan HTML/CSS atau framework pilihanmu.
 * ============================================================================
 */

const STORAGE_KEY = 'dompetku_data_v1';

// Struktur data bawaan saat aplikasi pertama kali dibuka
const DEFAULT_STATE = {
  dompet: [
    { id: 'tunai', nama: 'Tunai', saldoAwal: 0 },
    { id: 'bank', nama: 'Rekening Bank', saldoAwal: 0 },
    { id: 'ewallet', nama: 'E-Wallet', saldoAwal: 0 },
  ],
  transaksi: [
    // Contoh struktur item:
    // {
    //   id: 'trx_1700000000',
    //   tipe: 'pengeluaran', // 'pemasukan' | 'pengeluaran' | 'transfer'
    //   nominal: 25000,
    //   kategori: 'Makan & Minum',
    //   dompet: 'ewallet',
    //   dompetTujuan: null, // diisi id dompet jika tipe === 'transfer'
    //   tanggal: '2026-12-05', // format YYYY-MM-DD
    //   catatan: 'Makan siang'
    // }
  ],
  anggaran: {
    // Kosong di awal. Anggaran contoh yang terisi membuat halaman Anggaran
    // menampilkan batas yang tidak pernah dibuat pengguna.
  },
  targetTabungan: [
    // Contoh struktur item:
    // {
    //   id: 'goal_1700000000',
    //   nama: 'Dana Darurat',
    //   target: 10000000,
    //   terkumpul: 2500000,
    //   tenggat: '2027-06-01'
    // }
  ],
};

// State utama di memori
let state = loadData();

/* ============================================================================
 * 1. MANAJEMEN PENYIMPANAN (LOCALSTORAGE)
 * ============================================================================ */

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      dompet: parsed.dompet || structuredClone(DEFAULT_STATE.dompet),
      transaksi: parsed.transaksi || [],
      anggaran: parsed.anggaran || structuredClone(DEFAULT_STATE.anggaran),
      targetTabungan: parsed.targetTabungan || [],
    };
  } catch (err) {
    console.error('Gagal memuat data:', err);
    return structuredClone(DEFAULT_STATE);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetSemuaData() {
  state = structuredClone(DEFAULT_STATE);
  saveData();
  return state;
}

/* ============================================================================
 * 2. HELPER FORMAT RUPIAH & TANGGAL
 * ============================================================================ */

function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(angka || 0);
}

// Satuan ringkas mengikuti kebiasaan Indonesia. Tanpa ini angka 20 digit
// dicetak penuh dan melebarkan seluruh halaman di layar ponsel.
const SATUAN_RINGKAS = [
  [1e18, 'E'],
  [1e15, 'P'],
  [1e12, 'T'],
  [1e9, 'M'],
  [1e6, 'jt'],
  [1e3, 'rb'],
];

// Angka + satuan. Desimal mengikuti besar angkanya supaya "0,75 jt" tidak
// dibulatkan jadi "0,8 jt" (kehilangan 50 ribu).
function angkaSatuan(mutlak, bagi) {
  const hasil = mutlak / bagi;
  let teks;
  if (hasil >= 100) teks = String(Math.round(hasil));
  else if (hasil >= 10) teks = hasil.toFixed(1);
  else teks = hasil.toFixed(2);
  // Buang nol di belakang koma, lalu pakai koma desimal Indonesia.
  if (teks.includes('.')) teks = teks.replace(/0+$/, '').replace(/\.$/, '');
  return teks.replace('.', ',');
}

// 1.500.000 -> "1,5 jt". Tanda minus menempel ke angkanya.
function ringkasAngka(nilai) {
  const angka = Number(nilai) || 0;
  const mutlak = Math.abs(angka);
  let i = SATUAN_RINGKAS.findIndex(([batas]) => mutlak >= batas);

  if (i === -1) return String(Math.round(angka));

  // 999.999.999.999 jangan ditulis "1000 M": pembulatan yang jadi 1000 naik
  // satu satuan jadi "1 T".
  let teks = angkaSatuan(mutlak, SATUAN_RINGKAS[i][0]);
  while (Number(teks.replace(',', '.')) >= 1000 && i > 0) {
    i -= 1;
    teks = angkaSatuan(mutlak, SATUAN_RINGKAS[i][0]);
  }

  return `${angka < 0 ? '-' : ''}${teks} ${SATUAN_RINGKAS[i][1]}`;
}

function formatRupiahRingkas(angka) {
  const nilai = Number(angka) || 0;
  const inti = ringkasAngka(Math.abs(nilai));
  return nilai < 0 ? `-Rp ${inti}` : `Rp ${inti}`;
}

// Satu satuan untuk seluruh label sumbu supaya tidak muncul "1,5 E" di atas
// dan "750 P" di tengah, yang membuat kedua angka seolah beda skala.
function satuanRingkas(nilai) {
  const mutlak = Math.abs(Number(nilai) || 0);
  return SATUAN_RINGKAS.find(([batas]) => mutlak >= batas) || null;
}

// Ambang singkat: 13 digit ke atas (triliunan) sudah tidak muat di layar
// ponsel walau memakai ukuran huruf terkecil yang masih terbaca.
function perluRingkas(nilai) {
  return Math.abs(Number(nilai) || 0) >= 1e12;
}

// Mengubah input string seperti "Rp 50.000" menjadi integer 50000
function parseRupiah(str) {
  if (typeof str === 'number') return str;
  const bersih = String(str).replace(/[^0-9-]/g, '');
  return parseInt(bersih, 10) || 0;
}

function formatTanggal(isoDate) {
  if (!isoDate) return '-';
  return new Date(isoDate + 'T00:00:00').toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getBulanSekarang() {
  return kodeBulanLokal(new Date()); // Contoh: "2026-12"
}

// Format tanggal lokal (bukan UTC) supaya transaksi tengah malam tidak geser sehari
function kodeTanggalLokal(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function kodeBulanLokal(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}`;
}

/* ============================================================================
 * 3. DOMPET & SALDO
 * ============================================================================ */

// Menghitung saldo terkini tiap dompet secara dinamis dari saldoAwal + transaksi
function getDaftarDompet() {
  const saldoMap = {};
  state.dompet.forEach((d) => {
    saldoMap[d.id] = Number(d.saldoAwal) || 0;
  });

  state.transaksi.forEach((t) => {
    const nominal = Number(t.nominal) || 0;
    if (t.tipe === 'pemasukan' && saldoMap[t.dompet] !== undefined) {
      saldoMap[t.dompet] += nominal;
    } else if (t.tipe === 'pengeluaran' && saldoMap[t.dompet] !== undefined) {
      saldoMap[t.dompet] -= nominal;
    } else if (t.tipe === 'transfer') {
      if (saldoMap[t.dompet] !== undefined) saldoMap[t.dompet] -= nominal;
      if (saldoMap[t.dompetTujuan] !== undefined) saldoMap[t.dompetTujuan] += nominal;
    }
  });

  return state.dompet.map((d) => ({
    ...d,
    saldo: saldoMap[d.id],
  }));
}

function getTotalSaldo() {
  return getDaftarDompet().reduce((total, d) => total + d.saldo, 0);
}

function aturSaldoAwalDompet(dompetId, saldoBaru) {
  const target = state.dompet.find((d) => d.id === dompetId);
  if (!target) throw new Error('Dompet tidak ditemukan');
  target.saldoAwal = parseRupiah(saldoBaru);
  saveData();
  return getDaftarDompet();
}

/* ============================================================================
 * 4. TRANSAKSI (CRUD & FILTER)
 * ============================================================================ */

function tambahTransaksi({
  tipe, // 'pemasukan' | 'pengeluaran' | 'transfer'
  nominal,
  kategori,
  dompet,
  dompetTujuan = null,
  tanggal = kodeTanggalLokal(),
  catatan = '',
}) {
  const nilai = parseRupiah(nominal);
  if (nilai <= 0) throw new Error('Nominal harus lebih dari 0');
  if (tipe === 'transfer' && (!dompetTujuan || dompet === dompetTujuan)) {
    throw new Error('Dompet tujuan transfer tidak valid');
  }

  const transaksiBaru = {
    id: 'trx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    tipe,
    nominal: nilai,
    kategori: tipe === 'transfer' ? 'Transfer Dompet' : kategori || 'Lainnya',
    dompet,
    dompetTujuan: tipe === 'transfer' ? dompetTujuan : null,
    tanggal,
    catatan: catatan.trim(),
  };

  state.transaksi.unshift(transaksiBaru);
  saveData();
  return transaksiBaru;
}

function hapusTransaksi(id) {
  state.transaksi = state.transaksi.filter((t) => t.id !== id);
  saveData();
}

/**
 * Filter transaksi berdasarkan opsi tertentu
 * Contoh: filterTransaksi({ bulan: '2026-12', tipe: 'pengeluaran', keyword: 'kopi' })
 */
function filterTransaksi({ bulan = '', tipe = '', dompet = '', kategori = '', keyword = '' } = {}) {
  return state.transaksi
    .filter((t) => {
      if (bulan && !t.tanggal.startsWith(bulan)) return false;
      if (tipe && t.tipe !== tipe) return false;
      if (dompet && t.dompet !== dompet && t.dompetTujuan !== dompet) return false;
      if (kategori && t.kategori !== kategori) return false;
      if (keyword) {
        const q = keyword.toLowerCase();
        const cocokCatatan = t.catatan.toLowerCase().includes(q);
        const cocokKategori = t.kategori.toLowerCase().includes(q);
        if (!cocokCatatan && !cocokKategori) return false;
      }
      return true;
    })
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
}

/* ============================================================================
 * 5. ANGGARAN (BUDGETING)
 * ============================================================================ */

function aturAnggaran(kategori, batasNominal) {
  const nilai = parseRupiah(batasNominal);
  if (nilai <= 0) {
    delete state.anggaran[kategori];
  } else {
    state.anggaran[kategori] = nilai;
  }
  saveData();
  return getStatusAnggaran();
}

function getStatusAnggaran(bulan = getBulanSekarang()) {
  const pengeluaranBulanIni = filterTransaksi({ bulan, tipe: 'pengeluaran' });

  return Object.entries(state.anggaran).map(([kategori, batas]) => {
    const terpakai = pengeluaranBulanIni
      .filter((t) => t.kategori === kategori)
      .reduce((sum, t) => sum + t.nominal, 0);

    const persentase = batas > 0 ? Math.round((terpakai / batas) * 100) : 0;
    let status = 'aman'; // < 80%
    if (persentase >= 100) status = 'bahaya'; // >= 100%
    else if (persentase >= 80) status = 'peringatan'; // 80% - 99%

    return {
      kategori,
      batas,
      terpakai,
      sisa: batas - terpakai,
      persentase,
      status,
    };
  });
}

/* ============================================================================
 * 6. TARGET TABUNGAN (SAVINGS GOALS)
 * ============================================================================ */

function tambahTargetTabungan({ nama, target, terkumpul = 0, tenggat = '' }) {
  const targetBaru = {
    id: 'goal_' + Date.now(),
    nama: nama.trim(),
    target: parseRupiah(target),
    terkumpul: parseRupiah(terkumpul),
    tenggat,
  };
  state.targetTabungan.push(targetBaru);
  saveData();
  return targetBaru;
}

// Jika sumberDompetId diisi, otomatis mencatat pengeluaran dari dompet tersebut
function setorTabungan(goalId, nominal, sumberDompetId = null) {
  const goal = state.targetTabungan.find((g) => g.id === goalId);
  if (!goal) throw new Error('Target tabungan tidak ditemukan');

  const nilai = parseRupiah(nominal);
  if (nilai <= 0) throw new Error('Nominal setor harus lebih dari 0');

  goal.terkumpul += nilai;

  if (sumberDompetId) {
    tambahTransaksi({
      tipe: 'pengeluaran',
      nominal: nilai,
      kategori: 'Tabungan',
      dompet: sumberDompetId,
      catatan: `Setor tabungan: ${goal.nama}`,
    });
  } else {
    saveData();
  }

  return goal;
}

function hapusTargetTabungan(goalId) {
  state.targetTabungan = state.targetTabungan.filter((g) => g.id !== goalId);
  saveData();
}

function getDaftarTargetTabungan() {
  return state.targetTabungan.map((g) => ({
    ...g,
    persentase: g.target > 0 ? Math.min(100, Math.round((g.terkumpul / g.target) * 100)) : 0,
    sisaTarget: Math.max(0, g.target - g.terkumpul),
  }));
}

/* ============================================================================
 * 7. ANALISIS & DATA GRAFIK
 * ============================================================================ */

function getRingkasanBulanan(bulan = getBulanSekarang()) {
  const trx = filterTransaksi({ bulan });
  const pemasukan = trx
    .filter((t) => t.tipe === 'pemasukan')
    .reduce((sum, t) => sum + t.nominal, 0);
  const pengeluaran = trx
    .filter((t) => t.tipe === 'pengeluaran')
    .reduce((sum, t) => sum + t.nominal, 0);

  return {
    bulan,
    pemasukan,
    pengeluaran,
    selisih: pemasukan - pengeluaran,
    rasioTabungan: pemasukan > 0 ? Math.round(((pemasukan - pengeluaran) / pemasukan) * 100) : 0,
  };
}

// Cocok untuk Pie / Doughnut Chart pengeluaran per kategori
function getPengeluaranPerKategori(bulan = getBulanSekarang()) {
  const trx = filterTransaksi({ bulan, tipe: 'pengeluaran' });
  const grup = {};

  trx.forEach((t) => {
    grup[t.kategori] = (grup[t.kategori] || 0) + t.nominal;
  });

  const total = Object.values(grup).reduce((a, b) => a + b, 0);

  return Object.entries(grup)
    .map(([kategori, nominal]) => ({
      kategori,
      nominal,
      persentase: total > 0 ? Math.round((nominal / total) * 100) : 0,
    }))
    .sort((a, b) => b.nominal - a.nominal);
}

// Cocok untuk Bar / Line Chart tren 6 bulan terakhir
function getTren6Bulan() {
  const hasil = [];
  const skrg = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(skrg.getFullYear(), skrg.getMonth() - i, 1);
    const kodeBulan = kodeBulanLokal(d);
    const label = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
    const ringkasan = getRingkasanBulanan(kodeBulan);

    hasil.push({
      bulan: kodeBulan,
      label,
      pemasukan: ringkasan.pemasukan,
      pengeluaran: ringkasan.pengeluaran,
    });
  }
  return hasil;
}

/* ============================================================================
 * 8. EXPORT CSV & BACKUP/RESTORE JSON
 * ============================================================================ */

function unduhFile(konten, namaFile, mimeType) {
  const blob = new Blob([konten], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportCSV(bulan = '') {
  const data = filterTransaksi({ bulan });
  const header = ['Tanggal', 'Tipe', 'Kategori', 'Dompet', 'Dompet Tujuan', 'Nominal', 'Catatan'];

  const rows = data.map((t) => [
    t.tanggal,
    t.tipe,
    `"${t.kategori}"`,
    t.dompet,
    t.dompetTujuan || '-',
    t.nominal,
    `"${(t.catatan || '').replace(/"/g, '""')}"`,
  ]);

  const csvString = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const namaFile = `laporan-keuangan-${bulan || 'semua'}.csv`;
  unduhFile(csvString, namaFile, 'text/csv;charset=utf-8;');
}

function exportBackupJSON() {
  const payload = {
    app: 'DompetKu',
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const namaFile = `backup-uangsaku-${kodeTanggalLokal()}.json`;
  unduhFile(JSON.stringify(payload, null, 2), namaFile, 'application/json');
}

// Digunakan bersama <input type="file" accept=".json">
function importBackupJSON(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('File belum dipilih'));

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        const importedState = parsed.data || parsed;

        if (!Array.isArray(importedState.transaksi) || !Array.isArray(importedState.dompet)) {
          throw new Error('Format file backup tidak valid');
        }

        state = {
          dompet: importedState.dompet,
          transaksi: importedState.transaksi,
          anggaran: importedState.anggaran || {},
          targetTabungan: importedState.targetTabungan || [],
        };
        saveData();
        resolve(state);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsText(file);
  });
}
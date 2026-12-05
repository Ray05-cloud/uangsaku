/* ============================================================================
 * UI LAYER UangSaku
 * Menghubungkan js/core.js ke kerangka index.html.
 * ========================================================================== */

const VIEWS = ['beranda', 'transaksi', 'anggaran', 'tabungan', 'pengaturan'];
const JUDUL = {
  beranda: 'UangSaku - Beranda',
  transaksi: 'UangSaku - Transaksi',
  anggaran: 'UangSaku - Anggaran',
  tabungan: 'UangSaku - Tabungan',
  pengaturan: 'UangSaku - Pengaturan',
};

let filterAktif = '';

const el = {
  bannerGalat: document.getElementById('bannerGalat'),
  totalSaldo: document.getElementById('totalSaldo'),
  totalSaldoAsli: document.getElementById('totalSaldoAsli'),
  rPemasukan: document.getElementById('rPemasukan'),
  rPengeluaran: document.getElementById('rPengeluaran'),
  rSelisih: document.getElementById('rSelisih'),
  rRasio: document.getElementById('rRasio'),
  daftarDompet: document.getElementById('daftarDompet'),
  grafikTren: document.getElementById('grafikTren'),
  daftarTransaksi: document.getElementById('daftarTransaksi'),
  kosongTransaksi: document.getElementById('kosongTransaksi'),
  kosongTransaksiJudul: document.getElementById('kosongTransaksiJudul'),
  kosongTransaksiIsi: document.getElementById('kosongTransaksiIsi'),
  daftarAnggaran: document.getElementById('daftarAnggaran'),
  kosongAnggaran: document.getElementById('kosongAnggaran'),
  daftarTabungan: document.getElementById('daftarTabungan'),
  kosongTabungan: document.getElementById('kosongTabungan'),
  filterTipe: document.getElementById('filterTipe'),
  btnTambah: document.getElementById('btnTambah'),
  btnBackup: document.getElementById('btnBackup'),
  btnCsv: document.getElementById('btnCsv'),
  btnReset: document.getElementById('btnReset'),
  fileRestore: document.getElementById('fileRestore'),
  infoPengaturan: document.getElementById('infoPengaturan'),
  daftarSaldoAwal: document.getElementById('daftarSaldoAwal'),
  dialog: document.getElementById('dialogTransaksi'),
  form: document.getElementById('formTransaksi'),
  formError: document.getElementById('formError'),
  fTipe: document.getElementById('fTipe'),
  fNominal: document.getElementById('fNominal'),
  fKategori: document.getElementById('fKategori'),
  fDompet: document.getElementById('fDompet'),
  fTujuan: document.getElementById('fTujuan'),
  fTanggal: document.getElementById('fTanggal'),
  fCatatan: document.getElementById('fCatatan'),
  wrapKategori: document.getElementById('wrapKategori'),
  wrapTujuan: document.getElementById('wrapTujuan'),
  daftarKategori: document.getElementById('daftarKategori'),
  btnBatal: document.getElementById('btnBatal'),
  btnAturAnggaran: document.getElementById('btnAturAnggaran'),
  dialogAnggaran: document.getElementById('dialogAnggaran'),
  formAnggaran: document.getElementById('formAnggaran'),
  aKategori: document.getElementById('aKategori'),
  aBatas: document.getElementById('aBatas'),
  daftarKategoriAnggaran: document.getElementById('daftarKategoriAnggaran'),
  anggaranError: document.getElementById('anggaranError'),
  btnBatalAnggaran: document.getElementById('btnBatalAnggaran'),
  btnTargetBaru: document.getElementById('btnTargetBaru'),
  dialogTarget: document.getElementById('dialogTarget'),
  formTarget: document.getElementById('formTarget'),
  tNama: document.getElementById('tNama'),
  tTarget: document.getElementById('tTarget'),
  tTerkumpul: document.getElementById('tTerkumpul'),
  tTenggat: document.getElementById('tTenggat'),
  targetError: document.getElementById('targetError'),
  btnBatalTarget: document.getElementById('btnBatalTarget'),
  dialogSetor: document.getElementById('dialogSetor'),
  formSetor: document.getElementById('formSetor'),
  setorInfo: document.getElementById('setorInfo'),
  sNominal: document.getElementById('sNominal'),
  sDompet: document.getElementById('sDompet'),
  setorError: document.getElementById('setorError'),
  btnBatalSetor: document.getElementById('btnBatalSetor'),
  dialogSaldo: document.getElementById('dialogSaldo'),
  formSaldo: document.getElementById('formSaldo'),
  saldoInfo: document.getElementById('saldoInfo'),
  saldoNominal: document.getElementById('saldoNominal'),
  saldoError: document.getElementById('saldoError'),
  btnBatalSaldo: document.getElementById('btnBatalSaldo'),
  dialogHapus: document.getElementById('dialogHapus'),
  judulDialogHapus: document.getElementById('judulDialogHapus'),
  pesanDialogHapus: document.getElementById('pesanDialogHapus'),
  btnBatalHapus: document.getElementById('btnBatalHapus'),
  btnKonfirmasiHapus: document.getElementById('btnKonfirmasiHapus'),
};

/* ---------------------------------- Router -------------------------------- */

function bacaView() {
  const nama = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
  return VIEWS.includes(nama) ? nama : 'beranda';
}

function render() {
  const view = bacaView();

  VIEWS.forEach((nama) => {
    const section = document.querySelector(`[data-view="${nama}"]`);
    if (section) section.hidden = nama !== view;
  });

  document.querySelectorAll('[data-nav]').forEach((a) => {
    const aktif = a.dataset.nav === view;
    if (aktif) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  document.title = JUDUL[view];
  renderTotal();

  try {
    if (view === 'beranda') renderBeranda();
    if (view === 'transaksi') renderTransaksi();
    if (view === 'anggaran') renderAnggaran();
    if (view === 'tabungan') renderTabungan();
    if (view === 'pengaturan') renderPengaturan();
    el.bannerGalat.hidden = true;
  } catch (err) {
    tampilkanGalat('Bagian ini gagal dimuat: ' + err.message);
  }
}

function tampilkanGalat(pesan) {
  el.bannerGalat.textContent = pesan;
  el.bannerGalat.hidden = false;
}

window.addEventListener('hashchange', render);

/* --------------------------------- Header --------------------------------- */

function renderTotal() {
  const total = getTotalSaldo();
  const penuh = formatRupiah(total);

  el.totalSaldo.textContent = penuh;
  el.totalSaldoAsli.hidden = true;

  // Angka panjang bukan cuma terpotong: elemen ini melebarkan seluruh halaman
  // (320px jadi 474px) karena teksnya tidak bisa turun baris. Kalau tidak muat
  // atau sudah 13 digit ke atas, tulis singkat dan simpan angka penuh di baris
  // kecil. Lebar teks diukur dengan Range karena scrollWidth pada elemen teks
  // selalu sama dengan clientWidth walau isinya meluber.
  const jangkauan = document.createRange();
  jangkauan.selectNodeContents(el.totalSaldo);
  const lebarTeks = jangkauan.getBoundingClientRect().width;
  const ruang = el.totalSaldo.getBoundingClientRect().width;
  const tidakMuat = lebarTeks > ruang + 1;

  if (!tidakMuat && !perluRingkas(total)) return;

  el.totalSaldo.textContent = formatRupiahRingkas(total);
  el.totalSaldoAsli.textContent = penuh;
  el.totalSaldoAsli.hidden = false;
}

/* -------------------------------- Beranda --------------------------------- */

function buatKartuDompet(d) {
  const li = document.createElement('li');
  li.className = 'flex items-baseline justify-between gap-3 px-3.5 py-3';

  const nama = document.createElement('span');
  nama.className = 'text-[12px] text-muted';
  nama.textContent = d.nama;

  const saldo = document.createElement('span');
  saldo.className = 'text-[13px] font-semibold tabular-nums';
  saldo.textContent = formatRupiah(d.saldo);
  if (d.saldo < 0) saldo.classList.add('text-danger');

  li.append(nama, saldo);
  return li;
}

/* Angka ringkas untuk sumbu grafik: ruangnya sempit, "Rp 1.500.000" tidak muat.
   Satuan (rb/jt/M/T/P/E) ada di core.js supaya angka triliunan tidak dicetak
   penuh lalu diberi "M" seperti sebelumnya. `satuan` dipakai untuk memaksa satu
   satuan pada semua label sumbu. */
function ringkasRupiah(nilai, satuan) {
  if (!satuan) return ringkasAngka(nilai);
  const hasil = Number(nilai) || 0;
  if (hasil === 0) return '0';
  return `${angkaSatuan(Math.abs(hasil), satuan[0])} ${satuan[1]}`;
}

/* Batas atas grafik dibulatkan ke angka enak dibaca yang tidak lebih kecil dari
   nilai tertinggi. Daftarnya rapat (1 / 1,5 / 2 / 2,5 ...) supaya skala tidak
   menyisakan ruang kosong besar di atas batang tertinggi. */
function skalaAtas(nilai) {
  if (nilai <= 0) return 0;
  const pangkat = Math.pow(10, Math.floor(Math.log10(nilai)));
  const sisa = nilai / pangkat;
  const enak = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((k) => sisa <= k) || 10;
  return enak * pangkat;
}

function renderGrafikTren() {
  const data = getTren6Bulan();
  const mentah = Math.max(...data.map((b) => Math.max(b.pemasukan, b.pengeluaran)), 0);

  // Tanpa data, garis bantu dan sumbu kosong cuma hiasan yang menipu: terlihat
  // seperti "semua nol" padahal memang belum ada catatan. Cukup satu kalimat.
  if (mentah === 0) {
    const kosong = document.createElement('p');
    kosong.className = 'text-[11px] leading-relaxed text-muted';
    kosong.textContent = 'Belum ada transaksi enam bulan terakhir. Grafik muncul setelah transaksi pertama dicatat.';
    el.grafikTren.replaceChildren(kosong);
    return;
  }

  const puncak = skalaAtas(mentah);
  // Skala = batas atas yang tertulis di sumbu. Area plot 96px, tapi batang
  // hanya memakai 86px supaya batang tertinggi tidak menempel tepi kartu.
  const skala = puncak > 0 ? puncak : 1;
  const tinggiMaks = 86;

  const plot = document.createElement('div');
  plot.className = 'relative h-24';

  // Garis bantu: puncak, tengah, nol. Tanpa label, garis ini cuma hiasan.
  const bantu = document.createElement('div');
  bantu.className = 'pointer-events-none absolute inset-0';
  [0, 50, 100].forEach((pos) => {
    const garis = document.createElement('span');
    garis.className = 'absolute inset-x-0 border-t';
    garis.style.top = `${pos}%`;
    garis.style.borderTopStyle = pos === 100 ? 'solid' : 'dashed';
    garis.style.borderTopColor = pos === 100 ? '#22376f' : '#1b2f63';
    bantu.append(garis);
  });
  plot.append(bantu);

  const grup = document.createElement('div');
  grup.className = 'relative flex h-full items-end justify-between gap-1';

  data.forEach((b) => {
    const kolom = document.createElement('div');
    kolom.className = 'flex h-full flex-1 flex-col items-center justify-end';

    const area = document.createElement('div');
    area.className = 'flex w-full items-end justify-center gap-1';
    area.setAttribute('role', 'img');
    area.setAttribute(
      'aria-label',
      `${b.label}: masuk ${formatRupiah(b.pemasukan)}, keluar ${formatRupiah(b.pengeluaran)}`,
    );

    [
      [b.pemasukan, 'bg-gold'],
      [b.pengeluaran, 'bg-irislight'],
    ].forEach(([nilai, warna]) => {
      const batang = document.createElement('div');
      batang.className = `batang ${warna}`;
      // Nilai nol tetap terlihat sebagai garis tipis di dasar, jadi "nol"
      // tidak tertukar dengan "tidak ada data".
      batang.style.height = nilai > 0 ? `${Math.max(4, Math.round((nilai / skala) * tinggiMaks))}px` : '3px';
      batang.style.opacity = nilai > 0 ? '1' : '0.28';
      area.append(batang);
    });

    kolom.append(area);
    grup.append(kolom);
  });

  plot.append(grup);

  const sumbu = document.createElement('div');
  sumbu.className = 'flex gap-2';

  const labelSumbu = document.createElement('div');
  labelSumbu.className = 'relative h-24 w-9 shrink-0 text-[9px] tabular-nums text-muted';
  labelSumbu.setAttribute('aria-hidden', 'true');
  // Satu satuan untuk ketiga label (puncak, tengah, nol) supaya perbandingan
  // antargaris masuk akal.
  const satuan = satuanRingkas(puncak);
  [puncak, Math.round(puncak / 2), 0].forEach((nilai, i) => {
    const t = document.createElement('span');
    // Label digeser setengah tinggi huruf supaya garisnya benar-benar
    // melewati tengah angka, bukan menempel di bawahnya.
    t.className = 'absolute right-0 leading-none -translate-y-1/2';
    t.style.top = `${(i / 2) * 100}%`;
    t.textContent = puncak > 0 ? ringkasRupiah(nilai, satuan) : '';
    labelSumbu.append(t);
  });

  const kolomGrafik = document.createElement('div');
  kolomGrafik.className = 'min-w-0 flex-1';

  const bulan = document.createElement('div');
  bulan.className = 'mt-1.5 flex justify-between gap-1';
  data.forEach((b) => {
    const label = document.createElement('p');
    label.className = 'flex-1 text-center text-[10px] text-muted';
    label.textContent = b.label;
    bulan.append(label);
  });

  const skalaLabel = document.createElement('p');
  skalaLabel.className = 'mt-2 text-[10px] leading-relaxed text-muted';
  skalaLabel.textContent = 'Batang menunjukkan uang masuk dan keluar tiap bulan, termasuk transaksi bertanggal bulan lalu.';

  kolomGrafik.append(plot, bulan, skalaLabel);
  sumbu.append(labelSumbu, kolomGrafik);

  el.grafikTren.replaceChildren(sumbu);
}

function renderBeranda() {
  const ringkasan = getRingkasanBulanan();
  el.rPemasukan.textContent = formatRupiah(ringkasan.pemasukan);
  el.rPengeluaran.textContent = formatRupiah(ringkasan.pengeluaran);
  el.rSelisih.textContent = formatRupiah(ringkasan.selisih);

  el.rRasio.textContent = ringkasan.pemasukan > 0
    ? `Sisa ${ringkasan.rasioTabungan}% dari pemasukan bulan ini.`
    : 'Belum ada pemasukan tercatat bulan ini.';

  el.daftarDompet.replaceChildren(...getDaftarDompet().map(buatKartuDompet));
  renderGrafikTren();
}

/* ------------------------- Dialog konfirmasi hapus ------------------------ */

/* Satu dialog dipakai ketiga aksi hapus. Mengembalikan Promise<boolean> supaya
   pemanggil tetap ditulis `if (!ya) return;` seperti window.confirm.
   Fokus awal jatuh ke Batal, bukan ke tombol Hapus: aksi hapus tidak boleh
   terjadi karena Enter yang tidak sengaja tertekan. */
let selesaikanHapus = null;

function konfirmasiHapus({ judul, pesan, label }) {
  // Kalau dialog masih terbuka dari aksi sebelumnya, tutup sebagai "batal"
  // supaya showModal() tidak melempar InvalidStateError.
  if (el.dialogHapus.open) akhiriHapus(false);
  el.judulDialogHapus.textContent = judul;
  el.pesanDialogHapus.textContent = pesan;
  el.btnKonfirmasiHapus.textContent = label;
  el.dialogHapus.showModal();
  el.btnBatalHapus.focus();
  return new Promise((resolve) => {
    selesaikanHapus = resolve;
  });
}

function akhiriHapus(hasil) {
  el.dialogHapus.close();
  const selesai = selesaikanHapus;
  selesaikanHapus = null;
  if (selesai) selesai(hasil);
}

el.btnBatalHapus.addEventListener('click', () => akhiriHapus(false));
el.btnKonfirmasiHapus.addEventListener('click', () => akhiriHapus(true));
el.dialogHapus.addEventListener('cancel', (ev) => {
  ev.preventDefault();
  akhiriHapus(false);
});

/* ------------------------------- Transaksi -------------------------------- */

const TANDA = { pemasukan: '+', pengeluaran: '-', transfer: '' };
const WARNA_NOMINAL = { pemasukan: 'text-gold', pengeluaran: 'text-ivory', transfer: 'text-irislight' };

function namaDompet(id) {
  return state.dompet.find((d) => d.id === id)?.nama || id;
}

function buatBarisTransaksi(t) {
  const li = document.createElement('li');
  li.className = 'py-2';

  const barisAtas = document.createElement('div');
  barisAtas.className = 'flex items-baseline justify-between gap-3';

  const judul = document.createElement('p');
  // Judul dibiarkan membungkus, bukan dipotong ellipsis: catatan pengguna adalah
  // isi utama baris ini, jadi memotongnya menyembunyikan informasi.
  judul.className = 'min-w-0 break-words text-[13px] font-medium';
  judul.textContent = t.catatan || t.kategori;

  const nominal = document.createElement('p');
  nominal.className = `shrink-0 text-[13px] font-bold tabular-nums ${WARNA_NOMINAL[t.tipe]}`;
  const tanda = TANDA[t.tipe] ? `${TANDA[t.tipe]} ` : '';
  nominal.textContent = `${tanda}${formatRupiah(t.nominal).replace('-', '')}`;

  barisAtas.append(judul, nominal);

  const barisBawah = document.createElement('div');
  // Baris bawah setinggi target sentuh 44px supaya tombol Hapus tidak perlu
  // ditarik ke atas dengan margin negatif (yang membuat area hapus menimpa
  // nominal di baris atas, berisiko terhapus tanpa sengaja).
  barisBawah.className = 'mt-1 flex min-h-[44px] items-start justify-between gap-3';

  const detail = document.createElement('p');
  // text-pretty mencegah satu kata menggantung sendirian di baris terakhir
  // (mis. "Bank"), yang membuat baris transaksi terlihat berantakan di 320px.
  detail.className = 'min-w-0 text-pretty text-[11px] leading-snug text-muted';
  const tujuan = t.dompetTujuan ? ` ke ${namaDompet(t.dompetTujuan)}` : '';
  detail.textContent = `${formatTanggal(t.tanggal)} | ${t.kategori} | ${namaDompet(t.dompet)}${tujuan}`;

  const hapus = document.createElement('button');
  hapus.type = 'button';
  hapus.className = '-mr-2 shrink-0 rounded-md px-2 text-[11px] text-muted underline underline-offset-2';
  hapus.style.minWidth = '44px';
  hapus.style.minHeight = '44px';
  hapus.textContent = 'Hapus';
  hapus.setAttribute('aria-label', `Hapus transaksi ${t.catatan || t.kategori} ${formatRupiah(t.nominal)}`);
  hapus.addEventListener('click', async () => {
    const ya = await konfirmasiHapus({
      judul: 'Hapus transaksi?',
      pesan: `"${t.catatan || t.kategori}" sebesar ${formatRupiah(t.nominal)} akan dihapus dari catatan.`,
      label: 'Hapus transaksi',
    });
    if (!ya) return;
    hapusTransaksi(t.id);
    render();
  });

  barisBawah.append(detail, hapus);
  li.append(barisAtas, barisBawah);
  return li;
}

function renderTransaksi() {
  const data = filterTransaksi({ tipe: filterAktif });

  el.filterTipe.querySelectorAll('[data-filter]').forEach((b) => {
    b.setAttribute('aria-pressed', b.dataset.filter === filterAktif ? 'true' : 'false');
  });

  el.daftarTransaksi.replaceChildren(...data.map(buatBarisTransaksi));

  const kosong = data.length === 0;
  el.kosongTransaksi.hidden = !kosong;

  if (kosong) {
    if (state.transaksi.length === 0) {
      el.kosongTransaksiJudul.textContent = 'Belum ada transaksi.';
      el.kosongTransaksiIsi.textContent =
        'Tekan tombol Catat untuk mencatat pemasukan atau pengeluaran pertama.';
    } else {
      const nama = filterAktif === 'pemasukan' ? 'pemasukan' : filterAktif === 'pengeluaran' ? 'pengeluaran' : 'transfer';
      el.kosongTransaksiJudul.textContent = `Tidak ada ${nama} yang cocok.`;
      el.kosongTransaksiIsi.textContent =
        'Ada transaksi lain di luar saringan ini. Pilih Semua untuk melihat semuanya.';
    }
  }
}

/* -------------------------------- Anggaran -------------------------------- */

function warnaBar(status) {
  if (status === 'bahaya') return 'bg-danger';
  if (status === 'peringatan') return 'bg-gold';
  return 'bg-irislight';
}

function kartuAnggaran(a) {
  const li = document.createElement('li');
  li.className = 'rounded-xl border border-line bg-surface p-3';

  const baris = document.createElement('div');
  baris.className = 'flex items-baseline justify-between gap-3';

  const nama = document.createElement('span');
  nama.className = 'text-[13px] font-medium';
  nama.textContent = a.kategori;

  const angka = document.createElement('span');
  angka.className = 'text-[11px] tabular-nums text-muted';
  angka.textContent = `${formatRupiah(a.terpakai)} / ${formatRupiah(a.batas)}`;

  baris.append(nama, angka);

  const track = document.createElement('div');
  track.className = 'mt-2.5 h-1.5 w-full overflow-hidden rounded-full';
  track.style.background = '#1b2e6e';

  const isi = document.createElement('div');
  isi.className = `h-full ${warnaBar(a.status)}`;
  isi.style.width = `${Math.min(100, a.persentase)}%`;

  track.append(isi);

  const catatan = document.createElement('p');
  catatan.className = 'mt-2 text-[11px] text-muted';
  const kata = a.status === 'bahaya' ? 'melewati batas' : a.status === 'peringatan' ? 'mendekati batas' : 'masih aman';
  catatan.textContent = `${a.persentase}% terpakai, ${kata}. Sisa ${formatRupiah(a.sisa)}`;

  const ubah = document.createElement('button');
  ubah.type = 'button';
  ubah.className = '-mr-2 mt-1 shrink-0 rounded-md px-2 text-[11px] text-muted underline underline-offset-2';
  ubah.style.minWidth = '44px';
  ubah.style.minHeight = '44px';
  ubah.textContent = 'Ubah';
  ubah.setAttribute('aria-label', `Ubah batas anggaran ${a.kategori}`);
  ubah.addEventListener('click', () => bukaDialogAnggaran(a.kategori));

  const kaki = document.createElement('div');
  kaki.className = 'mt-1 flex justify-end';
  kaki.append(ubah);

  li.append(baris, track, catatan, kaki);
  return li;
}

/* Satu dialog untuk menambah dan mengubah batas. Membuka dari kartu mengisi
   kategori dan batas yang sudah ada, jadi tidak perlu fungsi hapus terpisah:
   mengisi 0 sudah menghapus batas di core.js. */
function bukaDialogAnggaran(kategori = '') {
  el.formAnggaran.reset();
  el.anggaranError.textContent = '';
  isiKategori();
  if (kategori) {
    el.aKategori.value = kategori;
    const batas = (state.anggaran || {})[kategori];
    el.aBatas.value = batas ? String(batas) : '';
    el.aKategori.readOnly = true;
  } else {
    el.aKategori.readOnly = false;
  }
  pembukaDialog = document.activeElement;
  el.dialogAnggaran.showModal();
  (kategori ? el.aBatas : el.aKategori).focus();
}

function tutupDialogAnggaran() {
  el.dialogAnggaran.close();
  const sasaran = pembukaDialog && pembukaDialog.offsetParent !== null ? pembukaDialog : el.btnAturAnggaran;
  if (sasaran.offsetParent !== null) sasaran.focus();
}

el.btnAturAnggaran.addEventListener('click', () => bukaDialogAnggaran());
el.btnBatalAnggaran.addEventListener('click', tutupDialogAnggaran);
el.dialogAnggaran.addEventListener('cancel', (ev) => {
  ev.preventDefault();
  tutupDialogAnggaran();
});

el.formAnggaran.addEventListener('submit', (ev) => {
  ev.preventDefault();
  el.anggaranError.textContent = '';

  const kategori = el.aKategori.value.trim();
  if (!kategori) {
    el.anggaranError.textContent = 'Kategori belum diisi.';
    return;
  }

  try {
    aturAnggaran(kategori, el.aBatas.value);
  } catch (err) {
    el.anggaranError.textContent = err.message;
    return;
  }

  tutupDialogAnggaran();
  render();

  // Daftar dibangun ulang, jadi tombol pembuka sudah lepas dari DOM.
  // Fokus dipindah ke tombol Ubah kategori yang sama supaya Tab tidak mulai dari atas.
  const lagi = [...el.daftarAnggaran.querySelectorAll('button')]
    .find((b) => b.getAttribute('aria-label') === `Ubah batas anggaran ${kategori}`);
  if (lagi) lagi.focus();
});

function renderAnggaran() {
  const data = getStatusAnggaran();
  el.daftarAnggaran.replaceChildren(...data.map(kartuAnggaran));
  el.kosongAnggaran.hidden = data.length > 0;
}

/* -------------------------------- Tabungan -------------------------------- */

function kartuTabungan(g) {
  const li = document.createElement('li');
  li.className = 'rounded-xl border border-line bg-surface p-3';

  const baris = document.createElement('div');
  baris.className = 'flex items-baseline justify-between gap-3';

  const nama = document.createElement('span');
  nama.className = 'text-[13px] font-medium';
  nama.textContent = g.nama;

  const persen = document.createElement('span');
  persen.className = 'text-[11px] font-semibold tabular-nums text-gold';
  persen.textContent = `${g.persentase}%`;

  baris.append(nama, persen);

  const track = document.createElement('div');
  track.className = 'mt-2.5 h-1.5 w-full overflow-hidden rounded-full';
  track.style.background = '#1b2e6e';

  const isi = document.createElement('div');
  isi.className = 'h-full bg-gold';
  isi.style.width = `${g.persentase}%`;

  track.append(isi);

  const catatan = document.createElement('p');
  catatan.className = 'mt-2 text-pretty text-[11px] leading-relaxed text-muted';
  catatan.textContent = `${formatRupiah(g.terkumpul)} dari ${formatRupiah(g.target)}. Sisa ${formatRupiah(g.sisaTarget)}` +
    (g.tenggat ? `. Tenggat ${formatTanggal(g.tenggat)}` : '');

  const setor = document.createElement('button');
  setor.type = 'button';
  setor.className = 'min-h-[44px] shrink-0 rounded-lg border border-[#5e74b8] px-3 text-[11px] font-semibold text-ivory';
  setor.textContent = 'Setor';
  setor.setAttribute('aria-label', `Setor tabungan ${g.nama}`);
  setor.addEventListener('click', () => bukaDialogSetor(g.id));

  const hapus = document.createElement('button');
  hapus.type = 'button';
  hapus.className = '-mr-2 min-h-[44px] shrink-0 rounded-md px-2 text-[11px] text-muted underline underline-offset-2';
  hapus.textContent = 'Hapus';
  hapus.setAttribute('aria-label', `Hapus target ${g.nama}`);
  hapus.addEventListener('click', async () => {
    const ya = await konfirmasiHapus({
      judul: 'Hapus target tabungan?',
      pesan: `Target "${g.nama}" akan dihapus. Uang yang sudah tersimpan tidak kembali ke dompet.`,
      label: 'Hapus target',
    });
    if (!ya) return;
    hapusTargetTabungan(g.id);
    render();
  });

  const kaki = document.createElement('div');
  kaki.className = 'mt-2.5 flex items-center justify-between gap-2';
  kaki.append(setor, hapus);

  li.append(baris, track, catatan, kaki);
  return li;
}

function renderTabungan() {
  const data = getDaftarTargetTabungan();
  el.daftarTabungan.replaceChildren(...data.map(kartuTabungan));
  el.kosongTabungan.hidden = data.length > 0;
}

/* ---------------------------- Dialog tabungan ----------------------------- */

let targetAktif = null;

function bukaDialogTarget() {
  el.formTarget.reset();
  el.targetError.textContent = '';
  pembukaDialog = document.activeElement;
  el.dialogTarget.showModal();
  el.tNama.focus();
}

function tutupDialogTarget() {
  el.dialogTarget.close();
  const sasaran = pembukaDialog && pembukaDialog.offsetParent !== null ? pembukaDialog : el.btnTargetBaru;
  if (sasaran.offsetParent !== null) sasaran.focus();
}

function bukaDialogSetor(goalId) {
  const goal = state.targetTabungan.find((g) => g.id === goalId);
  if (!goal) return;
  targetAktif = goalId;
  el.formSetor.reset();
  el.setorError.textContent = '';
  el.setorInfo.textContent = `${goal.nama}: ${formatRupiah(goal.terkumpul)} dari ${formatRupiah(goal.target)}.`;
  el.sDompet.replaceChildren(
    new Option('Tidak mencatat pengeluaran', ''),
    ...state.dompet.map((d) => new Option(d.nama, d.id)),
  );
  pembukaDialog = document.activeElement;
  el.dialogSetor.showModal();
  el.sNominal.focus();
}

function tutupDialogSetor() {
  el.dialogSetor.close();
  targetAktif = null;
  const sasaran = pembukaDialog && pembukaDialog.offsetParent !== null ? pembukaDialog : el.btnTargetBaru;
  if (sasaran.offsetParent !== null) sasaran.focus();
}

/* ------------------------------ Dialog form ------------------------------- */

function isiPilihanDompet() {
  const opsi = () => state.dompet.map((d) => {
    const o = document.createElement('option');
    o.value = d.id;
    o.textContent = d.nama;
    return o;
  });

  el.fDompet.replaceChildren(...opsi());
  el.fTujuan.replaceChildren(...opsi());
}

function isiKategori() {
  const set = new Set([
    ...Object.keys(state.anggaran || {}),
    ...state.transaksi.map((t) => t.kategori),
  ]);
  el.daftarKategori.replaceChildren();
  el.daftarKategoriAnggaran.replaceChildren();
  [...set].sort().forEach((k) => {
    const o = document.createElement('option');
    o.value = k;
    el.daftarKategori.append(o);
    el.daftarKategoriAnggaran.append(o.cloneNode(true));
  });
}

function perbaruiTipe() {
  const transfer = el.fTipe.value === 'transfer';
  el.wrapKategori.hidden = transfer;
  el.wrapTujuan.hidden = !transfer;
  el.fTujuan.required = transfer;
}

function bukaDialog() {
  el.form.reset();
  el.formError.textContent = '';
  el.fTanggal.value = kodeTanggalLokal(new Date());
  isiPilihanDompet();
  isiKategori();
  perbaruiTipe();
  pembukaDialog = document.activeElement;
  el.dialog.showModal();
  el.fNominal.focus();
}

el.btnTambah.addEventListener('click', bukaDialog);

// Kembalikan fokus ke elemen yang membuka dialog setiap kali dialog ditutup,
// termasuk lewat Escape. Tanpa ini pengguna keyboard terlempar ke awal halaman.
let pembukaDialog = null;

function tutupDialog() {
  el.dialog.close();
  const sasaran = pembukaDialog && pembukaDialog.offsetParent !== null ? pembukaDialog : el.btnTambah;
  if (sasaran.offsetParent !== null) sasaran.focus();
}

el.btnBatal.addEventListener('click', tutupDialog);
el.dialog.addEventListener('cancel', (ev) => {
  ev.preventDefault();
  tutupDialog();
});
el.fTipe.addEventListener('change', perbaruiTipe);

/* ------------------------- Handler dialog tabungan ------------------------ */

el.btnTargetBaru.addEventListener('click', bukaDialogTarget);
el.btnBatalTarget.addEventListener('click', tutupDialogTarget);
el.dialogTarget.addEventListener('cancel', (ev) => {
  ev.preventDefault();
  tutupDialogTarget();
});

el.formTarget.addEventListener('submit', (ev) => {
  ev.preventDefault();
  el.targetError.textContent = '';

  const nama = el.tNama.value.trim();
  if (!nama) {
    el.targetError.textContent = 'Nama target belum diisi.';
    el.tNama.focus();
    return;
  }
  if (parseRupiah(el.tTarget.value) <= 0) {
    el.targetError.textContent = 'Jumlah target harus lebih dari 0.';
    el.tTarget.focus();
    return;
  }

  tambahTargetTabungan({
    nama,
    target: el.tTarget.value,
    terkumpul: el.tTerkumpul.value || 0,
    tenggat: el.tTenggat.value,
  });

  tutupDialogTarget();
  render();

  const lagi = [...el.daftarTabungan.querySelectorAll('button')]
    .find((b) => b.getAttribute('aria-label') === `Setor tabungan ${nama}`);
  if (lagi) lagi.focus();
});

el.btnBatalSetor.addEventListener('click', tutupDialogSetor);
el.dialogSetor.addEventListener('cancel', (ev) => {
  ev.preventDefault();
  tutupDialogSetor();
});

el.formSetor.addEventListener('submit', (ev) => {
  ev.preventDefault();
  el.setorError.textContent = '';

  if (parseRupiah(el.sNominal.value) <= 0) {
    el.setorError.textContent = 'Nominal setor harus lebih dari 0.';
    el.sNominal.focus();
    return;
  }

  const nominal = parseRupiah(el.sNominal.value);
  const dompetId = el.sDompet.value;
  if (dompetId) {
    const dompet = getDaftarDompet().find((d) => d.id === dompetId);
    if (dompet && nominal > dompet.saldo) {
      el.setorError.textContent = `Saldo ${dompet.nama} cuma ${formatRupiah(dompet.saldo)}.`;
      el.sNominal.focus();
      return;
    }
  }

  try {
    setorTabungan(targetAktif, el.sNominal.value, el.sDompet.value || null);
  } catch (err) {
    el.setorError.textContent = err.message;
    return;
  }

  const id = targetAktif;
  tutupDialogSetor();
  render();

  const goal = getDaftarTargetTabungan().find((g) => g.id === id);
  const lagi = goal && [...el.daftarTabungan.querySelectorAll('button')]
    .find((b) => b.getAttribute('aria-label') === `Setor tabungan ${goal.nama}`);
  if (lagi) lagi.focus();
});

el.filterTipe.addEventListener('click', (ev) => {
  const tombol = ev.target.closest('[data-filter]');
  if (!tombol) return;
  filterAktif = tombol.dataset.filter;
  renderTransaksi();
});

el.form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  el.formError.textContent = '';

  try {
    tambahTransaksi({
      tipe: el.fTipe.value,
      nominal: el.fNominal.value,
      kategori: el.fKategori.value,
      dompet: el.fDompet.value,
      dompetTujuan: el.fTipe.value === 'transfer' ? el.fTujuan.value : null,
      tanggal: el.fTanggal.value || kodeTanggalLokal(new Date()),
      catatan: el.fCatatan.value,
    });
  } catch (err) {
    el.formError.textContent = err.message;
    return;
  }

  tutupDialog();
  render();
});

/* ------------------------------- Pengaturan ------------------------------- */

function barisSaldoAwal(d) {
  const li = document.createElement('li');
  li.className = 'flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3.5 py-2.5';

  const kiri = document.createElement('div');
  kiri.className = 'min-w-0';
  const nama = document.createElement('p');
  nama.className = 'text-[13px] font-medium';
  nama.textContent = d.nama;
  const ket = document.createElement('p');
  ket.className = 'text-[11px] text-muted';
  ket.textContent = `Saldo awal ${formatRupiah(d.saldoAwal)}`;
  kiri.append(nama, ket);

  const ubah = document.createElement('button');
  ubah.type = 'button';
  ubah.className = '-mr-2 min-h-[44px] shrink-0 rounded-md px-2 text-[11px] text-muted underline underline-offset-2';
  ubah.textContent = 'Ubah';
  ubah.setAttribute('aria-label', `Ubah saldo awal ${d.nama}`);
  ubah.addEventListener('click', () => bukaDialogSaldo(d, ubah));

  li.append(kiri, ubah);
  return li;
}

function renderPengaturan() {
  el.infoPengaturan.textContent = '';
  el.daftarSaldoAwal.replaceChildren(...getDaftarDompet().map(barisSaldoAwal));
}

/* Satu dialog dipakai untuk semua dompet; dompet yang sedang diubah disimpan
   di dompetAktif supaya tombol simpan tahu harus menulis ke mana. */
let dompetAktif = null;

function bukaDialogSaldo(d, pembuka) {
  dompetAktif = d.id;
  el.formSaldo.reset();
  el.saldoError.textContent = '';
  el.saldoInfo.textContent = `${d.nama}. Saldo terkini ${formatRupiah(d.saldo)} sudah termasuk transaksi.`;
  el.saldoNominal.value = d.saldoAwal ? String(d.saldoAwal) : '';
  pembukaDialog = pembuka || document.activeElement;
  el.dialogSaldo.showModal();
  el.saldoNominal.focus();
}

function tutupDialogSaldo() {
  el.dialogSaldo.close();
  dompetAktif = null;
  const sasaran = pembukaDialog && pembukaDialog.offsetParent !== null ? pembukaDialog : null;
  if (sasaran) sasaran.focus();
}

el.btnBatalSaldo.addEventListener('click', tutupDialogSaldo);
el.dialogSaldo.addEventListener('cancel', (ev) => {
  ev.preventDefault();
  tutupDialogSaldo();
});

el.formSaldo.addEventListener('submit', (ev) => {
  ev.preventDefault();
  el.saldoError.textContent = '';

  const bersih = el.saldoNominal.value.replace(/[^0-9]/g, '');
  if (!bersih) {
    el.saldoError.textContent = 'Tulis angka saldo, misalnya 1500000.';
    el.saldoNominal.focus();
    return;
  }

  const nama = getDaftarDompet().find((d) => d.id === dompetAktif)?.nama || 'Dompet';
  const id = dompetAktif;
  aturSaldoAwalDompet(id, bersih);
  const nilai = parseRupiah(bersih);
  tutupDialogSaldo();
  render();
  el.infoPengaturan.textContent = `Saldo awal ${nama} diset ke ${formatRupiah(nilai)}.`;

  // render() membangun ulang daftar, jadi tombol pembuka sudah hilang dari DOM.
  // Fokus dipindah ke tombol Ubah dompet yang sama supaya Tab tidak mulai dari atas.
  const lagi = [...el.daftarSaldoAwal.querySelectorAll('button')]
    .find((b) => b.getAttribute('aria-label') === `Ubah saldo awal ${nama}`);
  if (lagi) lagi.focus();
});

el.btnBackup.addEventListener('click', () => {
  exportBackupJSON();
  el.infoPengaturan.textContent = 'Berkas cadangan sudah diunduh.';
});

el.btnCsv.addEventListener('click', () => {
  exportCSV(getBulanSekarang());
  el.infoPengaturan.textContent = `Berkas CSV bulan ${getBulanSekarang()} sudah diunduh.`;
});

el.fileRestore.addEventListener('change', async (ev) => {
  const file = ev.target.files?.[0];
  if (!file) return;
  let pesan;
  try {
    await importBackupJSON(file);
    pesan = 'Cadangan berhasil dipulihkan.';
  } catch (err) {
    pesan = `Gagal memulihkan: ${err.message}`;
  }
  ev.target.value = '';
  render();
  el.infoPengaturan.textContent = pesan;
});

el.btnReset.addEventListener('click', async () => {
  const ya = await konfirmasiHapus({
    judul: 'Hapus semua data?',
    pesan: 'Seluruh transaksi, dompet, anggaran, dan target tabungan di browser ini akan dihapus. Tindakan ini tidak bisa dibatalkan.',
    label: 'Hapus semua data',
  });
  if (!ya) return;
  resetSemuaData();
  render();
  el.infoPengaturan.textContent = 'Semua data di browser ini sudah dihapus.';
});

/* ---------------------------------- Start --------------------------------- */

if (!location.hash) location.replace('#/beranda');
render();

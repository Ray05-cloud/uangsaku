# UangSaku

Catatan keuangan pribadi untuk satu orang. HTML + Tailwind + JS biasa, tanpa
framework, tanpa server, tanpa database. Data tinggal di localStorage browser.

## Isi folder

    index.html            kerangka 5 halaman + 6 dialog (transaksi, anggaran, target, setor, saldo awal, konfirmasi hapus)
    css/tailwind.css.in   sumber Tailwind (hanya 3 baris @tailwind)
    css/tw.css            hasil build Tailwind, sudah diminify, ini yang dipakai
    css/app.css           komponen sendiri: .field, .rule-title, .batang, .nav-tab
    js/core.js            logika murni: simpan data, hitung saldo, anggaran, tren
    js/ui.js              render DOM, router hash, dialog, backup/restore
    tailwind.config.js    palet dan font
    DESIGN.md             alasan tiap keputusan visual (dials, palet, bentuk)

## Alur pemakaian pertama

1. Pengaturan, isi saldo awal tiap dompet.
2. Tombol Catat di Beranda atau Transaksi untuk menambah pemasukan/pengeluaran.
3. Anggaran, tombol Atur untuk memberi batas per kategori. Tombol Ubah di kartu
   mengganti atau menghapus batas (isi 0 untuk menghapus).
4. Tabungan, tombol Target untuk membuat target, lalu Setor untuk menambah
   terkumpul. Setoran bisa sekaligus mengurangi saldo satu dompet.

## Menjalankan

Langsung buka `index.html` di browser, atau:

    python3 -m http.server 4174

lalu buka http://127.0.0.1:4174

## Kalau mengubah class Tailwind

`css/tw.css` adalah hasil build, bukan CDN. Setelah menambah/mengubah class di
`index.html` atau `js/ui.js`:

    npm install
    npm run build:css

Kalau lupa build, class baru tidak muncul (tanpa error, cuma tidak berstyling).

## Cara nominal panjang ditampilkan

Nominal di atas 12 digit tidak dicetak penuh. Saldo total dan label sumbu grafik
memakai satuan Indonesia: rb, jt, M (miliar), T (triliun), P (kuadriliun), E
(kuintiliun). Contoh: 1.500.000 jadi `1,5 jt`, 20.000.000.000.000.000.000 jadi
`20 E`.

- Saldo total: begitu angkanya 13 digit ke atas, angka besar diganti versi
  singkat dan angka penuh dipindah ke baris kecil di bawahnya, jadi tidak ada
  informasi yang hilang.
- Label sumbu grafik: ketiga label selalu memakai satu satuan yang sama supaya
  perbandingannya masuk akal (bukan `1,5 E` di atas dan `750 P` di tengah).
- Baris transaksi, anggaran, dan tabungan tetap memakai angka penuh karena
  ruangnya cukup dan pengguna perlu angka persisnya.

## Batasan yang perlu diketahui

- Data terikat ke browser dan domain. Pindah domain atau bersihkan data browser
  berarti data hilang, jadi pakai "Unduh cadangan" di halaman Pengaturan.
- Tidak sinkron antar perangkat dan tidak multi-pengguna.
- Kuota localStorage sekitar 5 MB per domain.

# UangSaku - arah desain

Catatan ini menjawab R-31 (setiap keputusan punya alasan satu baris) dan R-37
(arah desain harus ada sebelum membangun).

## Design Read

Aplikasi catatan uang pribadi untuk satu orang, dipakai sambil berdiri di kasir
atau di angkutan, di ponsel. Bahasa visual: tenang, padat, angka sebagai
bintang. Dial: **ENERGY 1 / RHYTHM 1 / MOTION 1**.

- ENERGY 1: tidak ada hero, tidak ada ilustrasi, tidak ada dekorasi. Layar
  pertama langsung saldo.
- RHYTHM 1: semua halaman memakai satu pola (judul + garis, lalu kartu daftar).
  Keseragaman disengaja supaya mata tidak belajar ulang tiap pindah tab.
- MOTION 1: hanya transisi hover/focus. Tidak ada animasi masuk.

## Palet (dari referensi Rey)

| Token | Hex | Alasan satu baris |
|---|---|---|
| navy | `#07143F` | Latar utama dari referensi; gelap karena dipakai malam hari di kasir dan hemat baterai OLED. |
| surface | `#0E2050` | Satu tingkat di atas navy supaya kartu terbaca tanpa bayangan. |
| elevated | `#152A66` | Isian kolom dan tombol sekunder: kontrol harus jelas "bisa diisi", bukan menyatu dengan latar. |
| line | `#22376F` | Garis pemisah dan tepi kartu; cukup terlihat, tidak bersaing dengan angka. |
| gold | `#FAB440` | Hanya untuk nominal uang dan angka saldo. Emas = uang, jadi sekali lihat tahu mana angka penting. |
| iris | `#4E47C6` | Aksen dari referensi; dipakai sebagai warna dasar seri pengeluaran. |
| irislight | `#8E8AD9` | Versi terang iris khusus teks dan batang grafik, karena `#4E47C6` gagal kontras di atas navy (3,4:1). |
| danger | `#FF6B85` | Pink referensi digeser terang supaya lolos 4,5:1 untuk saldo minus dan tombol hapus. |
| ivory / muted | `#F8FAFC` / `#A8B2C4` | Teks utama dan teks pendukung; muted tetap 6,9:1 di atas surface. |

Aturan pakai: emas tidak pernah dipakai untuk judul, filter aktif, atau garis
nav. Kalau emas dipakai di mana-mana, tidak ada lagi yang menandai uang.

## Tipografi

Plus Jakarta Sans, 400-800. Alasan: huruf Indonesia rancangan lokal, angka
tabularnya rapi untuk kolom nominal, dan bentuknya tidak se-generic Inter.

## Bentuk

Radius 12px kartu, 8px tombol, 2px batang grafik. Variasi ini yang memberi tahu
mana wadah (kartu) dan mana kontrol (tombol), bukan satu radius untuk semua.

## Keputusan yang sengaja ditolak

- Tidak ada carousel kartu dompet: kartu 60% lebar terpotong di tepi layar dan
  terasa seperti gimmick. Dompet jadi daftar vertikal.
- Tidak ada ikon Lucide berderet di bottom nav: label teks lebih cepat dibaca
  dan tidak menambah satu lapisan visual lagi.
- Tidak ada grafik donat kategori: pertanyaannya ("bulan ini bocor di mana")
  lebih cepat dijawab oleh batang enam bulan.

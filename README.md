# Aplikasi Invoice — GitHub Pages

Repository ini berfungsi sebagai **pembungkus (wrapper)** GitHub Pages untuk aplikasi Invoice yang backend dan aplikasinya masih berjalan di Google Apps Script.

## Isi repository

- `index.html` — halaman GitHub Pages yang menampilkan aplikasi melalui iframe.
- `assets/invoice-icon.png` — ikon aplikasi.
- `apps-script/Code.gs` — salinan kode backend Apps Script.
- `apps-script/Index.html` — salinan antarmuka asli Apps Script.

## Cara memasang ke GitHub Pages

1. Buat repository baru di GitHub, misalnya `aplikasi-invoice`.
2. Unggah seluruh isi folder ini ke root repository (jangan unggah file ZIP-nya saja).
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu proses publikasi selesai. GitHub akan menampilkan alamat Pages repository.

## Catatan penting

- URL Google Apps Script yang digunakan saat ini:
  `https://script.google.com/macros/s/AKfycbwTUI1UZqSQTnPCf39gmqh_h6FlChuSszVdEde2yVnf3phaqegGNC7ZG5p9FxL7UUpVYg/exec`
- Pastikan deployment Apps Script tetap aktif dan aksesnya diatur sesuai kebutuhan pengguna aplikasi.
- `google.script.run` hanya tersedia saat halaman berjalan di Google Apps Script. Karena itu, file `apps-script/Index.html` disimpan sebagai salinan sumber, sedangkan halaman GitHub Pages menampilkan aplikasi yang sudah berjalan melalui iframe.
- Perubahan pada aplikasi utama tetap dilakukan pada project Google Apps Script, lalu deploy versi baru jika diperlukan.
- Jika halaman tidak tampil di GitHub Pages, buka URL Apps Script melalui tombol **Buka langsung** untuk memeriksa status deployment.

## Pembaruan URL Apps Script

Jika URL deployment berubah, ganti URL pada atribut `href` dan `src` di `index.html`.

# Kasir Amoora

Aplikasi kasir untuk Amoora Chocolava Cheesecake, dibuat dengan React dan Vite.

## Fitur

- Login kasir dengan akun tetap `admin:000000`, serta opsi mengunci kasir.
- Katalog Amoora Box, Whole Cake, dan Hampers.
- Keranjang dengan pengendalian stok, pembayaran tunai/QRIS/transfer, dan hitung kembalian.
- Nama pelanggan, kanal penjualan, catatan pesanan, dan cetak struk.
- Riwayat transaksi dengan filter tanggal.
- Pengelolaan harga serta stok produk.
- Ringkasan laporan penjualan yang dapat difilter berdasarkan tanggal.
- Ekspor laporan keuangan ke CSV yang dapat dibuka di Microsoft Excel.
- Data produk dan transaksi disimpan di browser yang sedang digunakan.

## Menjalankan secara lokal

```sh
npm install
npm run dev
```

## Deploy ke Vercel

1. Impor repository ini di [Vercel](https://vercel.com/new).
2. Pilih framework **Vite**; gunakan build command `npm run build` dan output directory `dist`.
3. Pilih **Deploy**. Vercel akan memberikan URL publik.

## Catatan data

Data transaksi disimpan di `localStorage` browser, bukan database/server. Riwayat hanya tersedia pada browser/perangkat yang sama dan tidak dibagikan antarkasir. Gunakan database sebelum aplikasi dipakai untuk operasional multi-perangkat atau pencatatan keuangan resmi.

Login kasir selalu menggunakan akun `admin` dengan PIN `000000`; PIN ini sengaja tidak berubah agar mudah digunakan saat demo. Ini hanya gerbang tampilan di aplikasi browser, bukan autentikasi server, sehingga siapa pun yang mengetahui akun tersebut dapat masuk.

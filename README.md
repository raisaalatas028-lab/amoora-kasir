# Kasir Amoora

Aplikasi kasir untuk Amoora Chocolava Cheesecake, dibuat dengan React dan Vite.

## Fitur

- Katalog Amoora Box, Whole Cake, dan Hampers.
- Keranjang, pembayaran tunai/QRIS/debit, dan hitung kembalian.
- Riwayat dan ringkasan transaksi.
- Ekspor laporan keuangan ke CSV yang dapat dibuka di Microsoft Excel.
- Riwayat transaksi disimpan di browser yang sedang digunakan.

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

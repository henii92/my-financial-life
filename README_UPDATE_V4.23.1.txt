MY FINANCIAL LIFE V4.23.1 — DEBT PAYMENT CASH FLOW & CHRONOLOGICAL TRANSACTIONS

PERUBAHAN
1. Saat mencatat pembayaran utang/cicilan, pengguna memilih akun sumber dana (tunai, rekening bank, e-wallet, atau akun lain yang dibuat).
2. Pengguna dapat memasukkan tanggal, waktu, dan catatan pembayaran.
3. Pembayaran otomatis dicatat sebagai transaksi pengeluaran kategori Cicilan, ditautkan ke ID utang, sehingga masuk ke riwayat transaksi, arus kas bulanan, saldo akun, dan net worth.
4. Setiap kartu utang menampilkan riwayat pembayaran beserta tanggal, waktu, nominal, dan akun sumber.
5. Daftar transaksi terbaru dan seluruh riwayat transaksi diurutkan berdasarkan tanggal dan waktu transaksi terbaru ke terlama. Transaksi lama tanpa waktu memakai 00:00 sebagai fallback.
6. Pembayaran terkait utang dilindungi dari edit/hapus langsung di daftar transaksi agar saldo sisa utang dan riwayat tidak menjadi tidak sinkron.
7. Cache service worker dinaikkan agar pembaruan dapat dimuat oleh PWA.

CATATAN
- Data transaksi dan akun tetap menggunakan localStorage yang sama (mfl_v40_data); tidak menghapus data pengguna.
- Transaksi pembayaran lama yang belum memiliki debtId tidak dapat otomatis ditautkan ke riwayat suatu utang; transaksi tersebut tetap tersimpan sebagai transaksi biasa.
- Backup JSON sebelum update sangat disarankan.
- Belum diuji pada Android/Chrome runtime; lakukan uji pembayaran kecil setelah pemasangan.

CARA UPDATE
1. Ekspor backup JSON terlebih dahulu.
2. Ekstrak ZIP V4.23.1.
3. Upload seluruh isi folder ke root repository GitHub dan overwrite file lama.
4. Commit, tunggu deployment selesai, lalu buka ulang PWA. Jangan hapus data situs.

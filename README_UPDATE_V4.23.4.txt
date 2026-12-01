MY FINANCIAL LIFE V4.23.4 — PERBAIKAN TOMBOL BAYAR & RIWAYAT

Perbaikan dari V4.23.3:
- Tombol pembayaran tagihan/transaksi rutin diberi label “Bayar sekarang” dan styling hijau kontras agar mudah ditemukan pada layar HP.
- Setelah pembayaran dikonfirmasi, pembayaran dibuat sebagai transaksi pengeluaran tertaut ke jadwal, saldo akun sumber berkurang, dan cash flow diperbarui.
- Status bulan berjalan berubah menjadi “Sudah dibayar”; pembayaran kedua pada jadwal yang sama di bulan yang sama dicegah.
- Preview riwayat pembayaran per jadwal tetap maksimal 3 entri dan diurutkan terbaru dahulu berdasarkan tanggal, waktu, lalu waktu pencatatan.
- Riwayat perubahan anggaran diurutkan terbaru dahulu dan dibatasi 3 entri. Riwayat transfer juga diurutkan terbaru dahulu. Riwayat transaksi menggunakan tanggal dan waktu terbaru dahulu.
- Cache service worker dinaikkan ke mfl-v4234-recurring-paid-history3-newest-1 agar aplikasi meminta aset versi baru.

Data key tetap mfl_v40_data dan security key tetap mfl_v41_security. Ekspor backup JSON sebelum update.

MY FINANCIAL LIFE — UPDATE V4.23.2
Fitur: pembayaran tagihan/transaksi rutin dan ringkasan riwayat 3 terbaru

PERUBAHAN
1. Pada setiap jadwal tagihan/transaksi rutin aktif tersedia tombol “Tandai terbayar”.
2. Saat ditekan, aplikasi meminta nominal yang benar-benar dibayar, akun sumber dana, tanggal, waktu, dan catatan opsional.
3. Pembayaran menghasilkan satu transaksi PENGELUARAN pada riwayat transaksi. Saldo akun sumber otomatis berkurang karena transaksi tersebut ikut dihitung dalam cash flow.
4. Status terbayar disimpan per jadwal dan per bulan. Tombol dinonaktifkan setelah pembayaran bulan berjalan tercatat untuk mencegah pencatatan ganda.
5. Riwayat pembayaran pada setiap jadwal menampilkan maksimal 3 pembayaran terbaru. Transaksi yang terhubung tidak dapat diedit/dihapus dari daftar transaksi biasa agar status dan saldo tidak berbeda.
6. Ringkasan riwayat transaksi, transaksi terbaru dashboard, transfer, tabungan, investasi emas, perubahan anggaran, pembayaran utang, dan pembayaran rutin dibatasi 3 item terbaru. Daftar transaksi memiliki tombol “Lihat semua” untuk membuka seluruh hasil filter.
7. Data pembayaran disimpan di objek jadwal dan di data transaksi; backup JSON tetap mencakup keduanya. Data lama tetap dipertahankan.

CATATAN
- “Tandai terbayar” adalah pencatatan pembayaran, bukan autodebit atau transfer otomatis ke penyedia tagihan.
- Pastikan nominal dan akun sumber sesuai pembayaran aktual. Satu jadwal hanya dapat ditandai sekali untuk bulan berjalan; pembayaran parsial/lebih dari satu kali sebaiknya dicatat sebagai transaksi manual terpisah sampai fitur cicilan parsial dibuat.
- Backup JSON sebelum memperbarui aplikasi.
- Cache service worker dinaikkan ke mfl-v4232-recurring-paid-history3-1.

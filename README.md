# BayarKita 💳

Aplikasi web simulasi **pembayaran tagihan multi-layanan & isi pulsa/paket data**, dibangun murni dengan HTML5, CSS3, dan Vanilla JavaScript (ES6+) — tanpa backend/server nyata. Seluruh data bersifat dummy dan transaksi disimpan di `localStorage` browser.

> Fokus pengerjaan: **tampilan mobile** (sesuai ketentuan NIM genap), dengan layout "app frame" ala aplikasi dompet digital (bottom tab bar, kartu saldo, alur pembayaran bergaya modal bottom-sheet). Tampilan tetap responsif dan dapat digunakan di tablet & desktop.

## Cara Menjalankan

Tidak perlu instalasi apa pun.

1. Ekstrak file ZIP.
2. Buka file **`index.html`** langsung di browser (Chrome/Edge/Firefox terbaru), **atau**
3. Jalankan lewat local server (opsional, disarankan agar semua fitur ber-fungsi optimal):
   ```bash
   npx serve .
   # atau
   python3 -m http.server 8000
   ```
   lalu buka `http://localhost:8000`.

Tidak ada dependency instalasi (npm install dsb) — semua library eksternal (Font Awesome, Google Fonts, QRCode.js) dimuat via CDN dan butuh koneksi internet saat pertama kali membuka halaman.

## Struktur Folder

```
bayarkita/
├── index.html          # Struktur halaman & seluruh view (SPA)
├── css/
│   └── style.css        # Design tokens, layout mobile-first, dark mode, print style
├── js/
│   ├── data.js           # Seluruh data dummy (tagihan, SPP, provider, promo)
│   ├── utils.js           # Fungsi bantu: format Rupiah, localStorage, toast, validator
│   └── app.js              # Logika aplikasi: navigasi, rendering, alur pembayaran
└── README.md
```

## Fitur yang Diimplementasikan

### Navigasi & Struktur
- Single Page Application dengan 5 tampilan: **Beranda, Bayar Tagihan, SPP, Pulsa & Data, Riwayat**, dinavigasi lewat bottom tab bar bergaya aplikasi mobile.
- Kartu saldo digital (signature UI) dengan efek gradient mesh sebagai identitas visual "BayarKita".
- Dark / Light mode toggle (tersimpan di `localStorage`, mempertahankan preferensi).

### Bayar Tagihan (Listrik, PDAM, Internet, Seminar)
- Tab kategori + form input nomor pelanggan dengan validasi regex per kategori.
- Simulasi "Cek Tagihan" dengan loading state, menampilkan nama pelanggan, periode, nominal, denda (jika ada), dan jatuh tempo.
- 3 metode pembayaran wajib: **Virtual Account** (pilih bank → nomor VA acak + instruksi), **QRIS** (QR code asli via qrcode.js + countdown 5 menit), **Bayar di Teller/Kasir** (kode bayar + daftar lokasi).
- Setelah bayar: loading "Memproses pembayaran...", lalu struk digital yang bisa dicetak (`window.print()`) dan tersimpan ke riwayat.

### Biaya Kuliah / SPP (fitur unggulan)
- Input NIM → validasi format → daftar cicilan semester (6–8 item per NIM, 3 NIM dummy tersedia).
- Checkbox multi-pilih cicilan, status Lunas/Belum Lunas, total otomatis terhitung, tombol bayar nonaktif jika belum ada yang dipilih.
- Fitur tambahan **cek detail per Kode Tagihan** (contoh: `986248962487`) menampilkan No Tagihan, Deskripsi, Semester, dan Status.

### Isi Pulsa & Paket Data
- Grid 6 provider (Telkomsel, XL, Indosat, Tri, Smartfren, Axis) dengan **auto-deteksi provider** dari prefix nomor HP yang diketik.
- Pilihan nominal pulsa cepat (Rp10rb–Rp200rb) atau nominal custom, serta toggle ke daftar paket data.
- Preview ringkasan sebelum lanjut ke pembayaran (metode & proses sama seperti pembayaran tagihan).

### Riwayat Transaksi
- Semua transaksi sukses tersimpan permanen di `localStorage` dan tampil di tab Riwayat serta ringkas di Beranda.
- Filter berdasarkan kategori, tombol hapus riwayat dengan modal konfirmasi.

### UX Pendukung
- Toast notification (sukses/gagal/info), modal bottom-sheet untuk pembayaran & struk, skeleton/spinner loading di setiap proses async (disimulasikan dengan `setTimeout` 700–1300ms).
- Validasi form real-time & saat submit, pesan error spesifik per kasus.
- Semantic HTML + ARIA (`role`, `aria-live`, `aria-pressed`, `aria-selected`), fokus keyboard terlihat, skip-link ke konten utama.

### Edge Case yang Ditangani
- NIM / nomor pelanggan tidak terdaftar → pesan error, tidak lanjut ke pembayaran.
- Mencoba membayar tanpa memilih metode pembayaran → tombol bayar menampilkan error, tidak memproses transaksi.
- Nomor HP tidak valid (bukan diawali `08` atau panjang salah) → error inline.
- Saldo simulasi tidak mencukupi → transaksi ditolak dengan notifikasi.
- Hapus riwayat transaksi → butuh konfirmasi modal sebelum benar-benar dihapus.
- Cicilan SPP yang sudah Lunas → checkbox otomatis nonaktif, tidak bisa dibayar dua kali.

## Teknologi

- HTML5 semantic, CSS3 (Custom Properties, Flexbox, Grid, `prefers-reduced-motion`, media query cetak).
- Vanilla JavaScript ES6+ (modul IIFE, `localStorage`, `Set`, template literals, event delegation).
- CDN: Google Fonts (Fraunces, Inter, IBM Plex Mono), Font Awesome 6, QRCode.js.

## Data Simulasi

Contoh nomor pelanggan yang bisa dicoba (lihat `js/data.js` untuk daftar lengkap):

| Kategori  | Nomor Pelanggan yang Valid |
|-----------|------------------------------|
| PLN       | `112233445566`, `223344556677` |
| PDAM      | `8801234501`, `8801234502` |
| Internet  | `IH0098712345`, `IH0098765432` |
| Seminar   | `SEM2026WEB01`, `SEM2026AI002` |
| NIM (SPP) | `202310001`, `202210045`, `202410088` |

Saldo awal simulasi: **Rp5.000.000** (tersimpan otomatis di `localStorage` saat pertama kali dibuka).

## Catatan

Aplikasi ini **tidak terhubung ke database atau API nyata** — seluruh proses (cek tagihan, generate VA, QRIS, pembayaran) adalah simulasi front-end untuk keperluan tugas akademik. Tidak ada transaksi uang sungguhan yang terjadi.

---

**Nama Aplikasi:** BayarKita
**Fokus Pengerjaan:** Frontend Development (View Layer) — Mobile-first (NIM Genap)

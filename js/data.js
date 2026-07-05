/* ==========================================================================
   BayarKita — data.js
   Seluruh data simulasi (dummy) yang di-hardcode. Tidak ada koneksi backend.
   ========================================================================== */

const BANK_LIST = [
  { code: "bca", name: "BCA", prefix: "39021" },
  { code: "bni", name: "BNI", prefix: "98880" },
  { code: "mandiri", name: "Mandiri", prefix: "89508" },
  { code: "bri", name: "BRI", prefix: "26215" },
];

const TELLER_LOCATIONS = [
  { name: "Alfamart / Alfamidi", desc: "Seluruh gerai se-Indonesia, 24 jam" },
  { name: "Indomaret", desc: "Seluruh gerai se-Indonesia, 24 jam" },
  { name: "Kantor Pos Indonesia", desc: "Jam operasional 08.00–16.00" },
];

/* ---------------------------- TAGIHAN UMUM ---------------------------- */

const billData = {
  pln: {
    "221011450638": { name: "Aditiya", info: "JL. Sunan Giri No. 12, Tangeran", period: "Juni 2026", amount: 245000, penalty: 0, due: "2026-07-20" },
    "223344556677": { name: "Budi Santoso", info: "Jl. Kenanga No. 5, Jakarta", period: "Juni 2026", amount: 512500, penalty: 15000, due: "2026-07-15" },
    "334455667788": { name: "Siti Aminah", info: "Jl. Merdeka No. 88, Surabaya", period: "Juni 2026", amount: 178000, penalty: 0, due: "2026-07-22" },
    "445566778899": { name: "Hendra Wijaya", info: "Jl. Diponegoro No. 21, Semarang", period: "Juni 2026", amount: 390250, penalty: 25000, due: "2026-07-10" },
    "556677889900": { name: "Dewi Lestari", info: "Jl. Sudirman No. 3, Medan", period: "Juni 2026", amount: 267800, penalty: 0, due: "2026-07-25" },
  },
  pdam: {
    "8801234501": { name: "Aditiya", info: "Zona Selatan · Golongan Rumah Tangga", period: "Juni 2026", amount: 87500, penalty: 0, due: "2026-07-18" },
    "8801234502": { name: "Agus Prasetyo", info: "Zona Utara · Golongan Rumah Tangga", period: "Juni 2026", amount: 112300, penalty: 5000, due: "2026-07-12" },
    "8801234503": { name: "Maya Sari", info: "Zona Timur · Golongan Niaga", period: "Juni 2026", amount: 205750, penalty: 0, due: "2026-07-19" },
  },
  internet: {
    "IH0098712345": { name: "Aditiya", info: "Paket 30 Mbps Unlimited", period: "Juli 2026", amount: 335000, penalty: 0, due: "2026-07-05" },
    "IH0098765432": { name: "Farhan Ardiansyah", info: "Paket 50 Mbps Unlimited", period: "Juli 2026", amount: 425000, penalty: 20000, due: "2026-07-01" },
    "IH0011223344": { name: "Nadia Kusuma", info: "Paket 20 Mbps Unlimited", period: "Juli 2026", amount: 265000, penalty: 0, due: "2026-07-08" },
  },
  seminar: {
    "SEM2026WEB01": { name: "Webinar Frontend Modern 2026", info: "Kategori: Reguler · Kuota tersisa 40", period: "12 Juli 2026", amount: 150000, penalty: 0, due: "2026-07-11" },
    "SEM2026AI002": { name: "Seminar Nasional AI & Data", info: "Kategori: Mahasiswa · Kuota tersisa 15", period: "18 Juli 2026", amount: 75000, penalty: 0, due: "2026-07-17" },
    "SEMUXDESIGN3": { name: "Workshop UI/UX Design Sprint", info: "Kategori: Umum · Kuota tersisa 8", period: "25 Juli 2026", amount: 225000, penalty: 0, due: "2026-07-24" },
  },
};

const BILL_LABELS = {
  pln: { title: "Listrik PLN", icon: "fa-bolt", fieldLabel: "ID Pelanggan / No. Meter", pattern: /^\d{10,13}$/, hint: "10–13 digit angka" },
  pdam: { title: "PDAM / Air", icon: "fa-droplet", fieldLabel: "Nomor Pelanggan PDAM", pattern: /^\d{8,12}$/, hint: "8–12 digit angka" },
  internet: { title: "Internet & TV Kabel", icon: "fa-wifi", fieldLabel: "ID Pelanggan Internet", pattern: /^[A-Za-z0-9]{8,12}$/, hint: "8–12 karakter, boleh huruf/angka" },
  seminar: { title: "Seminar / Event", icon: "fa-ticket", fieldLabel: "Kode Registrasi Event", pattern: /^[A-Za-z0-9]{8,12}$/, hint: "8–12 karakter, boleh huruf/angka" },
};

/* ------------------------------ SPP / SEMESTER ------------------------------ */

const sppData = {
  "221011450638": {
    name: "Aditiya",
    prodi: "S1 Teknik Informatika",
    semester: "Ganjil 2025/2026",
    cicilan: [
      { id: 1, kode: "986248962481", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2500000, status: "paid" },
      { id: 2, kode: "986248962482", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2500000, status: "paid" },
      { id: 3, kode: "986248962483", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 2500000, status: "unpaid" },
      { id: 4, kode: "986248962484", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-4", amount: 2500000, status: "unpaid" },
      { id: 5, kode: "986248962485", desc: "Uang Praktikum Semester Ganjil", amount: 750000, status: "unpaid" },
      { id: 6, kode: "986248962486", desc: "Dana Kemahasiswaan & Almamater", amount: 350000, status: "unpaid" },
      { id: 7, kode: "986248962487", desc: "Tagihan UTS · Semester 20252", amount: 200000, status: "unpaid", note: "Belum Lunas" },
      { id: 8, kode: "986248962488", desc: "Tagihan UAS · Semester 20252", amount: 300000, status: "unpaid", note: "Belum Lunas" },
    ],
  },
  "202210045": {
    name: "Farhan Ardiansyah",
    prodi: "S1 Sistem Informasi",
    semester: "Ganjil 2025/2026",
    cicilan: [
      { id: 1, kode: "112233445501", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 2750000, status: "paid" },
      { id: 2, kode: "112233445502", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 2750000, status: "unpaid" },
      { id: 3, kode: "112233445503", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 2750000, status: "unpaid" },
      { id: 4, kode: "112233445504", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-4", amount: 2750000, status: "unpaid" },
      { id: 5, kode: "112233445505", desc: "Uang Praktikum Semester Ganjil", amount: 600000, status: "unpaid" },
      { id: 6, kode: "112233445506", desc: "Dana Kemahasiswaan & Almamater", amount: 350000, status: "paid" },
      { id: 7, kode: "112233445507", desc: "Denda Keterlambatan Cicilan 1", amount: 50000, status: "unpaid" },
    ],
  },
  "202410088": {
    name: "Nadia Kusuma",
    prodi: "S1 Desain Komunikasi Visual",
    semester: "Ganjil 2025/2026",
    cicilan: [
      { id: 1, kode: "778899001101", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 3100000, status: "unpaid" },
      { id: 2, kode: "778899001102", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 3100000, status: "unpaid" },
      { id: 3, kode: "778899001103", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 3100000, status: "unpaid" },
      { id: 4, kode: "778899001104", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-4", amount: 3100000, status: "unpaid" },
      { id: 5, kode: "778899001105", desc: "Uang Praktikum Studio Desain", amount: 900000, status: "unpaid" },
      { id: 6, kode: "778899001106", desc: "Dana Kemahasiswaan & Almamater", amount: 350000, status: "unpaid" },
    ],
  },
};

/* ------------------------------- PULSA & DATA ------------------------------- */

const providerPrefixMap = {
  telkomsel: ["0811", "0812", "0813", "0821", "0822", "0823", "0852", "0853"],
  indosat: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"],
  xl: ["0817", "0818", "0819", "0859", "0877", "0878"],
  tri: ["0895", "0896", "0897", "0898", "0899"],
  smartfren: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"],
  axis: ["0831", "0832", "0833", "0838"],
};

const providers = [
  { code: "telkomsel", name: "Telkomsel", color: "#e2001a" },
  { code: "indosat", name: "Indosat Ooredoo", color: "#ffd200" },
  { code: "xl", name: "XL Axiata", color: "#0072bc" },
  { code: "tri", name: "3 (Tri)", color: "#8e2de2" },
  { code: "smartfren", name: "Smartfren", color: "#e2001a" },
  { code: "axis", name: "Axis", color: "#5a2d82" },
];

const pulsaNominal = [10000, 25000, 50000, 100000, 200000];

const dataPackages = [
  { id: "dp1", name: "Paket Harian 1GB", quota: "1 GB / 1 hari", price: 5000 },
  { id: "dp2", name: "Paket Mingguan 5GB", quota: "5 GB / 7 hari", price: 25000 },
  { id: "dp3", name: "Paket Bulanan 10GB", quota: "10 GB / 30 hari", price: 55000 },
  { id: "dp4", name: "Paket Bulanan 25GB", quota: "25 GB / 30 hari", price: 100000 },
];

/* ------------------------------- PROMO BANNER ------------------------------- */

const promoBanners = [
  { title: "Bayar SPP Cicilan Ganda", desc: "Pilih beberapa cicilan sekaligus, praktis tanpa antre.", icon: "fa-graduation-cap" },
  { title: "Cashback Listrik 2%", desc: "Berlaku untuk pembayaran PLN via QRIS bulan ini.", icon: "fa-bolt" },
  { title: "Bebas Biaya Admin", desc: "Isi pulsa & paket data tanpa biaya tambahan.", icon: "fa-signal" },
];

// Enum & pemetaan ramah pengguna sesuai DPSI Revisi D & CYCLE PostgreSQL.sql

export const FLOW_INTENSITIES = [
  { value: "Spotting", label: "Bercak" },
  { value: "Light", label: "Ringan" },
  { value: "Medium", label: "Sedang" },
  { value: "Heavy", label: "Deras" },
];

export const FLOW_LABEL_MAP = Object.fromEntries(
  FLOW_INTENSITIES.map((item) => [item.value, item.label])
);

export const SYMPTOM_CATEGORIES = [
  "Kram Perut",
  "Sakit Kepala",
  "Nyeri Payudara",
  "Jerawat",
];

export const MOOD_OPTIONS = ["Senang", "Biasa", "Lelah", "Cemas", "Sedih"];

export const USER_GOALS = [
  "Lacak Siklus",
  "Program Hamil",
  "Pantau Kehamilan",
];

export const CONSENT_TYPES = [
  { value: "Siklus", label: "Data Siklus Menstruasi", desc: "Riwayat tanggal haid, durasi, dan intensitas aliran." },
  { value: "Gejala", label: "Data Gejala Harian", desc: "Kategori keluhan dan tingkat keparahan 1 sampai 5." },
  { value: "Wearable", label: "Sensor Perangkat Wearable", desc: "Suhu basal, detak jantung istirahat, dan langkah harian." },
];

export const CONTENT_MEDIA_TYPES = ["Artikel", "Gambar", "Audio", "Video", "Animasi"];

export const CONTENT_CATEGORIES = [
  "Siklus Menstruasi",
  "Gejala",
  "Kesuburan",
  "Kesehatan Mental",
  "Kehamilan",
];

export const CONTENT_STATUS_LABELS = {
  Draft: "Draf",
  Pending_Review: "Menunggu Tinjauan",
  Approved: "Disetujui",
  Revision_Needed: "Perlu Revisi",
  Published: "Terbit",
  Archived: "Diarsipkan",
};

export const REVIEW_STATUS_LABELS = {
  Approved: "Disetujui",
  Revision_Needed: "Perlu Revisi",
  Rejected: "Ditolak",
};

export const SHARE_STATUS_LABELS = {
  Pending: "Menunggu",
  Active: "Aktif",
  Revoked: "Dicabut",
};

export const ROLE_HOME_PATHS = {
  Pengguna: "/beranda",
  Partner: "/partner",
  Admin: "/admin",
  TenagaMedis: "/medis",
};

export const ROLE_LABELS = {
  Pengguna: "Pengguna",
  Partner: "Partner",
  Admin: "Admin Konten",
  TenagaMedis: "Tenaga Medis",
};

export const DEMO_ACCOUNTS = [
  { email: "demo01@example.test", label: "Pengguna", note: "demo01 (3 siklus)" },
  { email: "demo04@example.test", label: "Ibu Hamil", note: "demo04 (22 mgg)" },
  { email: "partner01@example.test", label: "Partner", note: "demo-token-01" },
  { email: "medis01@example.test", label: "Tenaga Medis", note: "Peninjau STR" },
  { email: "admin@example.test", label: "Admin Konten", note: "Kelola & Statistik" },
];

export const INSPECTOR_TABLES = [
  "SiklusMenstruasi",
  "Prediksi",
  "Gejala",
  "JurnalMood",
  "Kehamilan",
  "BerbagiKonten",
  "Konten",
  "TinjauanMedis",
  "Persetujuan",
  "Notifikasi",
  "KalkulatorKesehatan",
  "PerangkatWearable",
  "DataWearable",
  "Pengguna",
  "Partner",
  "TenagaMedis",
  "Admin",
  "Akun",
];

// Data for DompetKeluarga: the Santoso household, Jakarta, November 2026.
// All figures are in Indonesian Rupiah (IDR). Category actuals are never
// typed by hand: views sum them from TRANSACTIONS, so the dashboard, the
// budget bars and the transaction list always agree with each other.

export const HOUSEHOLD = {
  name: 'Keluarga Santoso',
  city: 'Jakarta',
  members: 4,
  month: 'November 2026',
  note: 'Ayah (Budi) works in logistics, Ibu (Sari) works part-time, two school-age children.',
};

export const INCOME = [
  { source: 'Gaji Ayah (Budi)', amount: 6000000 },
  { source: 'Gaji Ibu (Sari, paruh waktu)', amount: 2000000 },
  { source: 'Usaha sampingan (kue)', amount: 500000 },
];

export const CATEGORIES = [
  { id: 'hunian', label: 'Hunian', planned: 2500000, color: '#5b4bc4' },
  { id: 'makanan', label: 'Makanan', planned: 2000000, color: '#1e8a5a' },
  { id: 'transport', label: 'Transportasi', planned: 800000, color: '#d98a1f' },
  { id: 'pendidikan', label: 'Pendidikan', planned: 700000, color: '#2f7fb8' },
  { id: 'kesehatan', label: 'Kesehatan', planned: 400000, color: '#c24a7a' },
  { id: 'hiburan', label: 'Hiburan', planned: 500000, color: '#7a5a2e' },
  { id: 'tabungan', label: 'Tabungan', planned: 1600000, color: '#3a9e8f' },
];

export const GOALS = [
  { id: 'darurat', title: 'Dana darurat', target: 10000000, saved: 6400000, detail: '6 bulan biaya hidup, di rekening terpisah.' },
  { id: 'liburan', title: 'Liburan keluarga ke Yogyakarta', target: 5000000, saved: 2750000, detail: 'Tiket kereta, hotel 3 malam, dan jajan.' },
  { id: 'motor', title: 'DP motor baru', target: 8000000, saved: 1200000, detail: 'Mengganti motor lama yang sudah 9 tahun.' },
];

// Every expense and savings transfer of the month. Amounts are positive;
// category 'tabungan' marks a transfer into savings, not spending.
export const TRANSACTIONS = [
  { id: 1, date: '2026-11-01', desc: 'Sewa rumah', category: 'hunian', amount: 2000000 },
  { id: 2, date: '2026-11-01', desc: 'SPP sekolah anak', category: 'pendidikan', amount: 500000 },
  { id: 3, date: '2026-11-01', desc: 'Transfer ke tabungan', category: 'tabungan', amount: 1000000 },
  { id: 4, date: '2026-11-02', desc: 'Belanja pasar minggu 1', category: 'makanan', amount: 450000 },
  { id: 5, date: '2026-11-03', desc: 'Bensin motor', category: 'transport', amount: 150000 },
  { id: 6, date: '2026-11-05', desc: 'Listrik PLN', category: 'hunian', amount: 300000 },
  { id: 7, date: '2026-11-05', desc: 'Air + internet', category: 'hunian', amount: 200000 },
  { id: 8, date: '2026-11-06', desc: 'BPJS Kesehatan', category: 'kesehatan', amount: 150000 },
  { id: 9, date: '2026-11-07', desc: 'Buku & alat tulis', category: 'pendidikan', amount: 150000 },
  { id: 10, date: '2026-11-08', desc: 'Ojek online', category: 'transport', amount: 120000 },
  { id: 11, date: '2026-11-09', desc: 'Belanja pasar minggu 2', category: 'makanan', amount: 420000 },
  { id: 12, date: '2026-11-09', desc: 'Langganan streaming', category: 'hiburan', amount: 120000 },
  { id: 13, date: '2026-11-10', desc: 'Bensin motor', category: 'transport', amount: 150000 },
  { id: 14, date: '2026-11-12', desc: 'Makan di luar', category: 'makanan', amount: 150000 },
  { id: 15, date: '2026-11-14', desc: 'Obat & vitamin', category: 'kesehatan', amount: 130000 },
  { id: 16, date: '2026-11-15', desc: 'Transfer ke tabungan', category: 'tabungan', amount: 500000 },
  { id: 17, date: '2026-11-15', desc: 'Nonton bioskop keluarga', category: 'hiburan', amount: 250000 },
  { id: 18, date: '2026-11-15', desc: 'Tol + parkir', category: 'transport', amount: 100000 },
  { id: 19, date: '2026-11-16', desc: 'Belanja pasar minggu 3', category: 'makanan', amount: 430000 },
  { id: 20, date: '2026-11-17', desc: 'Bensin motor', category: 'transport', amount: 150000 },
  { id: 21, date: '2026-11-20', desc: 'Jajan anak', category: 'makanan', amount: 100000 },
  { id: 22, date: '2026-11-21', desc: 'Dokter gigi', category: 'kesehatan', amount: 100000 },
  { id: 23, date: '2026-11-22', desc: 'Mainan anak', category: 'hiburan', amount: 250000 },
  { id: 24, date: '2026-11-23', desc: 'Belanja pasar minggu 4', category: 'makanan', amount: 400000 },
  { id: 25, date: '2026-11-24', desc: 'Bensin motor', category: 'transport', amount: 150000 },
];

export function totalIncome() {
  return INCOME.reduce((sum, row) => sum + row.amount, 0);
}

export function actualByCategory(transactions) {
  const totals = {};
  for (const cat of CATEGORIES) totals[cat.id] = 0;
  for (const tx of transactions) {
    if (totals[tx.category] !== undefined) totals[tx.category] += tx.amount;
  }
  return totals;
}

export function totalSpending(actuals) {
  return CATEGORIES.filter((c) => c.id !== 'tabungan')
    .reduce((sum, c) => sum + actuals[c.id], 0);
}

export function formatRupiah(amount) {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

export function formatShort(amount) {
  if (amount >= 1000000) return 'Rp ' + (amount / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt';
  if (amount >= 1000) return 'Rp ' + Math.round(amount / 1000) + ' rb';
  return 'Rp ' + amount;
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return d + ' ' + months[m - 1] + ' ' + y;
}

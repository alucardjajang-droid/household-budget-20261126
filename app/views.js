// View renderers for DompetKeluarga. Each function takes the live state and
// returns an HTML string; main.js inserts it and wires up the controls.
// Charts are plain SVG drawn by code, so the site needs no library.

import { CATEGORIES, GOALS, INCOME, formatRupiah, formatShort, formatDate, totalIncome, actualByCategory, totalSpending } from './data.js';

// Text a user typed (a transaction description, a search term) must never
// break the page's markup, so escape it before it goes into HTML.
export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function donutChart(actuals) {
  const parts = CATEGORIES.filter((c) => actuals[c.id] > 0);
  const total = parts.reduce((s, c) => s + actuals[c.id], 0);
  const size = 220;
  const r = 80;
  const cx = size / 2;
  const cy = size / 2;
  let angle = -90;
  let arcs = '';
  for (const cat of parts) {
    const share = actuals[cat.id] / total;
    const a0 = angle;
    const a1 = angle + share * 360;
    const large = share > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos((a0 * Math.PI) / 180);
    const y0 = cy + r * Math.sin((a0 * Math.PI) / 180);
    const x1 = cx + r * Math.cos((a1 * Math.PI) / 180);
    const y1 = cy + r * Math.sin((a1 * Math.PI) / 180);
    arcs += '<path d="M ' + cx + ' ' + cy + ' L ' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z" fill="' + cat.color + '"/>';
    angle = a1;
  }
  const legend = parts.map((c) => '<li><span class="dot" style="background:' + c.color + '"></span>' +
    c.label + ' — <strong>' + formatShort(actuals[c.id]) + '</strong> (' +
    Math.round((actuals[c.id] / total) * 100) + '%)</li>').join('');
  return '<div class="donut-wrap"><svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Donat pembagian pengeluaran">' +
    arcs + '<circle cx="' + cx + '" cy="' + cy + '" r="52" fill="#fff"/><text x="' + cx + '" y="' + (cy - 4) +
    '" text-anchor="middle" class="donut-total">' + formatShort(total) + '</text><text x="' + cx + '" y="' + (cy + 16) +
    '" text-anchor="middle" class="donut-label">total keluar</text></svg><ul class="legend">' + legend + '</ul></div>';
}

export function barRow(label, value, max, color, note) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return '<div class="bar-row"><div class="bar-head"><span>' + label + '</span><span><strong>' +
    formatRupiah(value) + '</strong>' + (note ? ' <em>' + note + '</em>' : '') + '</span></div>' +
    '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:' + color + '"></div></div></div>';
}

export function dashboardView(state) {
  const actuals = actualByCategory(state.transactions);
  const income = totalIncome();
  const spending = totalSpending(actuals);
  const saved = actuals.tabungan;
  const remaining = income - spending - saved;
  const rate = Math.round((saved / income) * 1000) / 10;
  const over = CATEGORIES.filter((c) => actuals[c.id] > c.planned);
  const alerts = over.length
    ? '<div class="alerts"><strong>Perhatian:</strong> ' + over.map((c) =>
      c.label + ' lewat anggaran ' + formatRupiah(actuals[c.id] - c.planned)).join(' · ') + '.</div>'
    : '<div class="alerts ok"><strong>Aman:</strong> semua kategori masih dalam anggaran bulan ini.</div>';
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const recentRows = recent.map((tx) => '<tr><td>' + formatDate(tx.date) + '</td><td>' + escapeHtml(tx.desc) + '</td><td>' +
    CATEGORIES.find((c) => c.id === tx.category).label + '</td><td class="num">−' + formatRupiah(tx.amount) + '</td></tr>').join('');
  const incomeRows = INCOME.map((row) => '<li><span>' + row.source + '</span><strong>' + formatRupiah(row.amount) + '</strong></li>').join('');
  return '<h1>Dasbor Anggaran — ' + state.month + '</h1>' +
    '<p class="lede">Keluarga Santoso, ' + state.city + ' · 4 anggota · Semua angka bulan ini sudah teralokasi, tidak ada yang kosong.</p>' +
    '<section class="kpis">' +
    '<div class="kpi"><span>Pemasukan</span><strong>' + formatRupiah(income) + '</strong><em>3 sumber</em></div>' +
    '<div class="kpi"><span>Pengeluaran</span><strong>' + formatRupiah(spending) + '</strong><em>di luar tabungan</em></div>' +
    '<div class="kpi"><span>Tabungan</span><strong>' + formatRupiah(saved) + '</strong><em>' + rate + '% dari pemasukan</em></div>' +
    '<div class="kpi"><span>Sisa</span><strong>' + formatRupiah(remaining) + '</strong><em>belum teralokasi</em></div>' +
    '</section>' + alerts +
    '<div class="cols">' +
    '<section class="card"><h2>Ke mana uang pergi</h2>' + donutChart(actuals) + '</section>' +
    '<section class="card"><h2>Pemasukan bulan ini</h2><ul class="plain">' + incomeRows + '</ul>' +
    '<p class="note">Pemasukan tetap tiap bulan. Usaha kue Sari menambah Rp 500.000 di bulan November.</p>' +
    '<h2>Transaksi terbaru</h2><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>' +
    recentRows + '</tbody></table><p><a class="btn" href="#/transaksi">Lihat semua transaksi →</a></p></section>' +
    '</div>';
}

export function transactionsView(state) {
  const options = ['<option value="">Semua kategori</option>'].concat(
    CATEGORIES.map((c) => '<option value="' + c.id + '"' + (state.filterCat === c.id ? ' selected' : '') + '>' + c.label + '</option>')).join('');
  const q = (state.filterText || '').toLowerCase();
  const rows = [...state.transactions]
    .filter((tx) => (!state.filterCat || tx.category === state.filterCat) && (!q || tx.desc.toLowerCase().includes(q)))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const body = rows.map((tx) => '<tr><td>' + formatDate(tx.date) + '</td><td>' + escapeHtml(tx.desc) + '</td><td>' +
    CATEGORIES.find((c) => c.id === tx.category).label + '</td><td class="num">−' + formatRupiah(tx.amount) + '</td>' +
    '<td class="actions"><button data-edit="' + tx.id + '">Ubah</button> <button data-del="' + tx.id + '">Hapus</button></td></tr>').join('');
  const total = rows.reduce((s, tx) => s + tx.amount, 0);
  const catOptions = CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.label + '</option>').join('');
  return '<h1>Transaksi</h1><p class="lede">' + state.transactions.length +
    ' transaksi tercatat di bulan November 2026. Menambah, mengubah, atau menghapus langsung mengubah total di bawah dan di dasbor.</p>' +
    '<section class="card"><h2>Tambah transaksi</h2><form id="tx-form" class="form-grid">' +
    '<label>Tanggal<input type="date" name="date" value="2026-11-28" required></label>' +
    '<label>Keterangan<input type="text" name="desc" placeholder="cth. Belanja sayur" required></label>' +
    '<label>Kategori<select name="category">' + catOptions + '</select></label>' +
    '<label>Jumlah (Rp)<input type="number" name="amount" min="1000" step="1000" placeholder="150000" required></label>' +
    '<button class="btn primary" type="submit">Simpan transaksi</button></form>' +
    '<p class="note" id="tx-form-msg">Isi formulir lalu tekan Simpan. Untuk mengubah transaksi lama, tekan Ubah pada barisnya.</p></section>' +
    '<section class="card"><h2>Daftar transaksi</h2><div class="filters">' +
    '<input type="search" id="tx-search" placeholder="Cari keterangan…" value="' + escapeHtml(state.filterText || '') + '">' +
    '<select id="tx-cat">' + options + '</select></div>' +
    '<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead><tbody>' +
    (body || '<tr><td colspan="5">Tidak ada transaksi yang cocok dengan filter.</td></tr>') + '</tbody></table>' +
    '<p class="total-line">Total yang ditampilkan: <strong>' + formatRupiah(total) + '</strong> (' + rows.length + ' transaksi)</p></section>';
}

export function budgetView(state) {
  const actuals = actualByCategory(state.transactions);
  const maxPlanned = Math.max(...CATEGORIES.map((c) => Math.max(c.planned, actuals[c.id])));
  const cards = CATEGORIES.map((c) => {
    const actual = actuals[c.id];
    const diff = actual - c.planned;
    const pct = Math.round((actual / c.planned) * 100);
    const badge = diff > 0
      ? '<span class="badge over">Lewat ' + formatRupiah(diff) + '</span>'
      : '<span class="badge under">Sisa ' + formatRupiah(-diff) + '</span>';
    return '<div class="budget-card"><div class="bar-head"><span><strong>' + c.label + '</strong> ' + badge + '</span><span>' +
      pct + '% dari rencana</span></div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + Math.min(100, pct) + '%;background:' + c.color + '"></div></div>' +
      '<p>Rencana ' + formatRupiah(c.planned) + ' · Aktual ' + formatRupiah(actual) + '</p></div>';
  }).join('');
  const plannedTotal = CATEGORIES.reduce((s, c) => s + c.planned, 0);
  const actualTotal = CATEGORIES.reduce((s, c) => s + actuals[c.id], 0);
  return '<h1>Anggaran per Kategori</h1><p class="lede">Rencana melawan kenyataan, dihitung langsung dari transaksi bulan ini. Total rencana ' +
    formatRupiah(plannedTotal) + ', total aktual ' + formatRupiah(actualTotal) + '.</p>' +
    '<div class="cols"><section class="card"><h2>Semua kategori</h2>' + cards + '</section>' +
    '<section class="card"><h2>Yang paling besar</h2>' +
    barRow('Hunian', actuals.hunian, maxPlanned, '#5b4bc4') +
    barRow('Makanan', actuals.makanan, maxPlanned, '#1e8a5a') +
    barRow('Tabungan', actuals.tabungan, maxPlanned, '#3a9e8f') +
    barRow('Transportasi', actuals.transport, maxPlanned, '#d98a1f', 'lewat anggaran') +
    barRow('Hiburan', actuals.hiburan, maxPlanned, '#7a5a2e', 'lewat anggaran') +
    '<p class="note">Transportasi dan Hiburan melewati rencana bulan ini — dua-duanya karena bensin dan jalan-jalan keluarga di pertengahan bulan. Anggaran bulan depan menaikkan keduanya Rp 50.000 dan memangkas Hiburan Rp 70.000.</p>' +
    '<p><a class="btn" href="#/transaksi">Periksa transaksi penyebabnya →</a></p></section></div>';
}

export function goalsView(state) {
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const left = g.target - g.saved;
    return '<div class="goal-card"><h3>' + g.title + '</h3><p>' + g.detail + '</p>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;background:#1e8a5a"></div></div>' +
      '<p><strong>' + formatRupiah(g.saved) + '</strong> dari ' + formatRupiah(g.target) + ' · ' + pct + '% · kurang ' + formatRupiah(left) + '</p>' +
      '<form class="goal-form" data-goal="' + g.id + '"><input type="number" min="1000" step="1000" placeholder="Jumlah (Rp)" required>' +
      '<button class="btn primary" type="submit">Tambah ke tujuan</button></form></div>';
  }).join('');
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return '<h1>Tujuan Menabung</h1><p class="lede">Tiga tujuan keluarga. Total terkumpul ' + formatRupiah(totalSaved) +
    ' dari ' + formatRupiah(totalTarget) + ' (' + Math.round((totalSaved / totalTarget) * 100) + '%).</p>' +
    '<div class="goals">' + cards + '</div>' +
    '<section class="card"><h2>Cara keluarga ini menabung</h2><p>Setiap tanggal 1 dan 15, transfer otomatis masuk ke rekening tabungan sebelum uang dipakai. Dana darurat dipisah di rekening lain supaya tidak terpakai untuk belanja harian.</p></section>';
}

export function calculatorView(state) {
  const income = state.calcIncome;
  const need = Math.round(income * 0.5);
  const want = Math.round(income * 0.3);
  const save = income - need - want;
  const actuals = actualByCategory(state.transactions);
  const realNeed = actuals.hunian + actuals.makanan + actuals.transport + actuals.pendidikan + actuals.kesehatan;
  const realWant = actuals.hiburan;
  const realSave = actuals.tabungan;
  const pct = (v) => Math.round((v / income) * 1000) / 10;
  const verdict = realNeed / income > 0.5
    ? 'Kebutuhan keluarga ini ' + pct(realNeed) + '% — di atas target 50%. Wajar untuk Jakarta: sewa dan sekolah mengambil porsi besar. Keinginan hanya ' + pct(realWant) + '%, jadi tabungan tetap terjaga di ' + pct(realSave) + '%.'
    : 'Pembagian bulan ini sudah sesuai aturan 50/30/20.';
  return '<h1>Kalkulator 50/30/20</h1><p class="lede">Aturan klasik: 50% kebutuhan, 30% keinginan, 20% tabungan. Masukkan pemasukan bulanan dan lihat pembagiannya — dibandingkan dengan kenyataan keluarga Santoso bulan ini.</p>' +
    '<section class="card"><h2>Pemasukan bulanan (Rp)</h2>' +
    '<input type="number" id="calc-income" min="1000000" step="50000" value="' + income + '">' +
    '<div class="split"><div><span>Kebutuhan · 50%</span><strong>' + formatRupiah(need) + '</strong></div>' +
    '<div><span>Keinginan · 30%</span><strong>' + formatRupiah(want) + '</strong></div>' +
    '<div><span>Tabungan · 20%</span><strong>' + formatRupiah(save) + '</strong></div></div></section>' +
    '<section class="card"><h2>Kenyataan bulan ini</h2>' +
    barRow('Kebutuhan (hunian, makan, transport, sekolah, kesehatan)', realNeed, income, '#5b4bc4', pct(realNeed) + '%') +
    barRow('Keinginan (hiburan)', realWant, income, '#d98a1f', pct(realWant) + '%') +
    barRow('Tabungan', realSave, income, '#1e8a5a', pct(realSave) + '%') +
    '<p class="note">' + verdict + '</p></section>';
}

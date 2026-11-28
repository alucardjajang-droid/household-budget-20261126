// DompetKeluarga: hash router and all interactions. State lives in memory
// (a fresh load always shows the November data), so every control's effect
// is visible immediately and screenshots stay deterministic.

import { dashboardView, transactionsView, budgetView, goalsView, calculatorView } from './views.js';
import { GOALS, TRANSACTIONS, formatRupiah } from './data.js';

const state = {
  month: 'November 2026',
  city: 'Jakarta',
  transactions: TRANSACTIONS.map((tx) => ({ ...tx })),
  goals: GOALS.map((g) => ({ ...g })),
  filterCat: '',
  filterText: '',
  calcIncome: 8500000,
  editingId: null,
};

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('nav a')];

function route() {
  const hash = location.hash || '#/';
  const view = hash.replace(/^#\/?/, '').split('/')[0];
  navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#/' + view || (view === '' && a.getAttribute('href') === '#/')));
  if (view === 'transaksi') app.innerHTML = transactionsView(state);
  else if (view === 'anggaran') app.innerHTML = budgetView(state);
  else if (view === 'tujuan') app.innerHTML = goalsView(state);
  else if (view === 'kalkulator') app.innerHTML = calculatorView(state);
  else app.innerHTML = dashboardView(state);
  wire();
}

function wire() {
  const form = document.getElementById('tx-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const amount = Number(data.get('amount'));
      if (!data.get('desc').trim() || !(amount > 0)) return;
      if (state.editingId) {
        const tx = state.transactions.find((t) => t.id === state.editingId);
        tx.date = data.get('date');
        tx.desc = data.get('desc').trim();
        tx.category = data.get('category');
        tx.amount = amount;
        state.editingId = null;
        document.getElementById('tx-form-msg').textContent = 'Transaksi berhasil diubah.';
      } else {
        const nextId = Math.max(...state.transactions.map((t) => t.id)) + 1;
        state.transactions.push({ id: nextId, date: data.get('date'), desc: data.get('desc').trim(), category: data.get('category'), amount });
        document.getElementById('tx-form-msg').textContent = 'Transaksi baru tersimpan: ' + data.get('desc').trim() + ' ' + formatRupiah(amount) + '.';
      }
      form.reset();
      form.querySelector('[name="date"]').value = '2026-11-28';
      route();
    });
  }
  const search = document.getElementById('tx-search');
  if (search) {
    search.addEventListener('input', () => { state.filterText = search.value; refreshList(); });
  }
  const cat = document.getElementById('tx-cat');
  if (cat) {
    cat.addEventListener('change', () => { state.filterCat = cat.value; refreshList(); });
  }
  app.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tx = state.transactions.find((t) => t.id === Number(btn.dataset.edit));
      const f = document.getElementById('tx-form');
      f.querySelector('[name="date"]').value = tx.date;
      f.querySelector('[name="desc"]').value = tx.desc;
      f.querySelector('[name="category"]').value = tx.category;
      f.querySelector('[name="amount"]').value = tx.amount;
      state.editingId = tx.id;
      document.getElementById('tx-form-msg').textContent = 'Mengubah: ' + tx.desc + '. Tekan Simpan untuk menyimpan perubahan.';
      f.scrollIntoView({ behavior: 'smooth' });
    });
  });
  app.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== Number(btn.dataset.del));
      route();
    });
  });
  app.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = Number(form.querySelector('input').value);
      if (!(amount > 0)) return;
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      goal.saved = Math.min(goal.target, goal.saved + amount);
      route();
    });
  });
  const calc = document.getElementById('calc-income');
  if (calc) {
    calc.addEventListener('input', () => {
      const value = Number(calc.value);
      if (value > 0) { state.calcIncome = value; route(); }
    });
  }
}

function refreshList() {
  const keepFocus = document.activeElement && document.activeElement.id;
  route();
  if (keepFocus) {
    const el = document.getElementById(keepFocus);
    if (el) { el.focus(); if (el.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length); }
  }
}

window.addEventListener('hashchange', route);
route();

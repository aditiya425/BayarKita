/* ==========================================================================
   BayarKita — utils.js
   Fungsi bantu: format, penyimpanan localStorage, notifikasi, dsb.
   ========================================================================== */

const STORAGE_KEYS = {
  TRANSACTIONS: "bayarkita_transactions",
  BALANCE: "bayarkita_balance",
  THEME: "bayarkita_theme",
};

/* ------------------------------- FORMATTING ------------------------------- */

function formatRupiah(number) {
  return "Rp" + Math.round(number).toLocaleString("id-ID");
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
}

function formatDateTime(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) +
    ", " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function randomDigits(n) {
  let s = "";
  for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10);
  return s;
}

function generateTrxId() {
  return "TRX" + Date.now().toString().slice(-8) + randomDigits(4);
}

function generateVA(bankPrefix) {
  return bankPrefix + randomDigits(11);
}

function generatePaymentCode() {
  return "PAY-" + randomDigits(3) + "-" + randomDigits(4) + "-" + randomDigits(3);
}

/* ------------------------------- LOCAL STORAGE ------------------------------- */

function getTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) || [];
  } catch (e) {
    return [];
  }
}

function saveTransaction(trx) {
  const list = getTransactions();
  list.unshift(trx);
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(list));
}

function clearTransactions() {
  localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
}

function getBalance() {
  const b = localStorage.getItem(STORAGE_KEYS.BALANCE);
  if (b === null) {
    const initial = 5000000;
    localStorage.setItem(STORAGE_KEYS.BALANCE, initial);
    return initial;
  }
  return parseInt(b, 10);
}

function setBalance(v) {
  localStorage.setItem(STORAGE_KEYS.BALANCE, Math.max(0, Math.round(v)));
}

function deductBalance(amount) {
  const current = getBalance();
  setBalance(current - amount);
  return current - amount;
}

/* ---------------------------------- TOAST ---------------------------------- */

let toastTimer = null;
function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const icons = { success: "fa-circle-check", error: "fa-circle-exclamation", info: "fa-circle-info" };
  const el = document.createElement("div");
  el.className = `toast toast--${type}`;
  el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
  container.appendChild(el);
  requestAnimationFrame(() => el.classList.add("toast--show"));
  setTimeout(() => {
    el.classList.remove("toast--show");
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

/* --------------------------------- VALIDATORS --------------------------------- */

function detectProvider(phone) {
  const prefix4 = phone.slice(0, 4);
  for (const [code, prefixes] of Object.entries(providerPrefixMap)) {
    if (prefixes.includes(prefix4)) return code;
  }
  return null;
}

function isValidPhone(phone) {
  return /^08\d{8,11}$/.test(phone);
}

function isValidNIM(nim) {
  return /^\d{9,12}$/.test(nim);
}

/* --------------------------------- MISC --------------------------------- */

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function debounce(fn, wait) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

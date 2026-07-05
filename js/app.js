/* ==========================================================================
   BayarKita — app.js
   Logika aplikasi: navigasi SPA, rendering dinamis, validasi form,
   alur pembayaran (VA / QRIS / Teller), riwayat transaksi, tema.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------- STATE ------------------------------- */

  const state = {
    view: "dashboard",
    billCategory: "pln",
    currentBill: null,       // { category, refId, name, amount, ... }
    currentNim: null,
    selectedCicilan: new Set(),
    pulsa: { provider: null, mode: "pulsa", nominal: null, dataPackage: null },
    pendingPayment: null,    // { category, refId, desc, amount, meta }
    selectedMethod: null,
    selectedBank: null,
    qrisTimer: null,
  };

  /* ------------------------------- INIT ------------------------------- */

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    bindNav();
    bindTopbar();
    renderBalance();
    renderQuickGrid();
    renderPromo();
    renderRecentTrx();
    renderBillTabs();
    bindBillForm();
    bindSppForm();
    bindPulsaForm();
    bindRiwayat();
    bindModals();
    renderProviderGrid();
    renderNominalGrid();
    renderDataPackages();
  });

  /* ------------------------------- THEME ------------------------------- */

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
    document.documentElement.setAttribute("data-theme", saved);
    updateThemeIcon(saved);
    document.getElementById("themeToggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(STORAGE_KEYS.THEME, next);
      updateThemeIcon(next);
    });
  }
  function updateThemeIcon(theme) {
    const btn = document.getElementById("themeToggle");
    btn.innerHTML = theme === "dark" ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    btn.setAttribute("aria-pressed", theme === "dark");
  }

  function bindTopbar() {
    document.getElementById("profileBtn").addEventListener("click", () => {
      showToast("Halo, Pengguna BayarKita! Fitur profil lengkap segera hadir.", "info");
    });
  }

  /* ------------------------------- NAVIGATION ------------------------------- */

  function bindNav() {
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.nav));
    });
  }

  function switchView(name) {
    state.view = name;
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("view--active", v.dataset.view === name));
    document.querySelectorAll(".bottom-nav__btn").forEach((b) => b.classList.toggle("is-active", b.dataset.nav === name));
    document.getElementById("viewport").scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    document.getElementById("viewport").focus({ preventScroll: true });
    if (name === "riwayat") renderRiwayat();
    if (name === "dashboard") { renderBalance(); renderRecentTrx(); }
  }

  /* ------------------------------- DASHBOARD ------------------------------- */

  function renderBalance() {
    document.getElementById("balanceAmount").textContent = formatRupiah(getBalance());
    document.getElementById("balanceNumber").textContent = "•••• •••• •••• 7749";
  }

  const QUICK_ITEMS = [
    { label: "Listrik", icon: "fa-bolt", color: "#e8a33d", action: () => goToBill("pln") },
    { label: "PDAM", icon: "fa-droplet", color: "#1b8a73", action: () => goToBill("pdam") },
    { label: "Internet", icon: "fa-wifi", color: "#0f5c52", action: () => goToBill("internet") },
    { label: "Seminar", icon: "fa-ticket", color: "#c8852a", action: () => goToBill("seminar") },
    { label: "SPP Kuliah", icon: "fa-graduation-cap", color: "#0a3f38", action: () => switchView("spp") },
    { label: "Pulsa/Data", icon: "fa-signal", color: "#1b8a73", action: () => switchView("pulsa") },
    { label: "Riwayat", icon: "fa-clock-rotate-left", color: "#5b7b74", action: () => switchView("riwayat") },
    { label: "Bantuan", icon: "fa-circle-question", color: "#8a5a10", action: () => showToast("FAQ: hubungi CS simulasi di bayarkita@help.id", "info") },
  ];

  function renderQuickGrid() {
    const grid = document.getElementById("quickGrid");
    grid.innerHTML = QUICK_ITEMS.map((item, i) => `
      <button class="quick-item" role="listitem" data-idx="${i}" type="button">
        <span class="quick-item__icon" style="background:${item.color}"><i class="fa-solid ${item.icon}"></i></span>
        <span class="quick-item__label">${item.label}</span>
      </button>
    `).join("");
    grid.querySelectorAll(".quick-item").forEach((btn) => {
      btn.addEventListener("click", () => QUICK_ITEMS[btn.dataset.idx].action());
    });
  }

  function goToBill(category) {
    state.billCategory = category;
    switchView("tagihan");
    renderBillTabs();
    resetBillForm();
  }

  function renderPromo() {
    const wrap = document.getElementById("promoScroll");
    wrap.innerHTML = promoBanners.map((p) => `
      <div class="promo-card" role="listitem">
        <span class="promo-card__icon"><i class="fa-solid ${p.icon}"></i></span>
        <div><h3>${p.title}</h3><p>${p.desc}</p></div>
      </div>
    `).join("");
  }

  function renderRecentTrx() {
    const list = getTransactions().slice(0, 3);
    const wrap = document.getElementById("recentTrx");
    if (!list.length) {
      wrap.innerHTML = `<div class="empty-state" style="padding:24px 10px;"><i class="fa-solid fa-inbox"></i><p>Belum ada transaksi.</p></div>`;
      return;
    }
    wrap.innerHTML = list.map(trxCardHtml).join("");
  }

  /* ------------------------------- BAYAR TAGIHAN ------------------------------- */

  function renderBillTabs() {
    const tabs = document.getElementById("billTabs");
    tabs.innerHTML = Object.entries(BILL_LABELS).map(([key, val]) => `
      <button class="tab-btn ${key === state.billCategory ? "is-active" : ""}" role="tab"
        aria-selected="${key === state.billCategory}" data-cat="${key}" type="button">
        <i class="fa-solid ${val.icon}"></i> ${val.title}
      </button>
    `).join("");
    tabs.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.billCategory = btn.dataset.cat;
        renderBillTabs();
        resetBillForm();
      });
    });
    const cfg = BILL_LABELS[state.billCategory];
    document.getElementById("billInputLabel").textContent = cfg.fieldLabel;
    document.getElementById("billInput").placeholder = "Masukkan " + cfg.fieldLabel.toLowerCase();
    document.getElementById("billInputHint").textContent = "Format: " + cfg.hint;
  }

  function resetBillForm() {
    document.getElementById("billInput").value = "";
    document.getElementById("billInput").classList.remove("is-invalid");
    document.getElementById("billInputError").textContent = "";
    document.getElementById("billResult").innerHTML = "";
    state.currentBill = null;
  }

  function bindBillForm() {
    document.getElementById("billForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const cfg = BILL_LABELS[state.billCategory];
      const input = document.getElementById("billInput");
      const val = input.value.trim();
      const errEl = document.getElementById("billInputError");
      errEl.textContent = "";
      input.classList.remove("is-invalid");

      if (!val) {
        errEl.textContent = "Nomor pelanggan wajib diisi.";
        input.classList.add("is-invalid");
        return;
      }
      if (!cfg.pattern.test(val)) {
        errEl.textContent = `Format tidak valid. ${cfg.hint}.`;
        input.classList.add("is-invalid");
        return;
      }

      const btn = document.getElementById("checkBillBtn");
      setBtnLoading(btn, true, "Mengecek...");
      document.getElementById("billResult").innerHTML = "";

      sleep(700).then(() => {
        setBtnLoading(btn, false, '<i class="fa-solid fa-magnifying-glass"></i> Cek Tagihan');
        const data = billData[state.billCategory][val];
        if (!data) {
          errEl.textContent = "Nomor pelanggan tidak ditemukan / belum terdaftar.";
          input.classList.add("is-invalid");
          showToast("Nomor pelanggan tidak ditemukan.", "error");
          return;
        }
        state.currentBill = { category: state.billCategory, refId: val, ...data };
        renderBillResult(state.currentBill);
      });
    });
  }

  function renderBillResult(bill) {
    const total = bill.amount + (bill.penalty || 0);
    const cfg = BILL_LABELS[bill.category];
    const html = `
      <div class="card detail-card">
        <div class="detail-card__head">
          <h3><i class="fa-solid ${cfg.icon}"></i> ${cfg.title}</h3>
          ${bill.penalty ? '<span class="badge badge--danger">Ada Denda</span>' : '<span class="badge badge--success">Lancar</span>'}
        </div>
        <div class="detail-row"><span class="detail-row__label">Nama / Judul</span><span class="detail-row__value">${escapeHtml(bill.name)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Info</span><span class="detail-row__value">${escapeHtml(bill.info)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Periode</span><span class="detail-row__value">${escapeHtml(bill.period)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Tagihan Pokok</span><span class="detail-row__value">${formatRupiah(bill.amount)}</span></div>
        ${bill.penalty ? `<div class="detail-row"><span class="detail-row__label">Denda</span><span class="detail-row__value">${formatRupiah(bill.penalty)}</span></div>` : ""}
        <div class="detail-row"><span class="detail-row__label">Jatuh Tempo</span><span class="detail-row__value">${formatDate(bill.due)}</span></div>
        <div class="detail-row detail-row--total"><span class="detail-row__label">Total Bayar</span><span class="detail-row__value">${formatRupiah(total)}</span></div>
        <button class="btn btn--primary btn--block" style="margin-top:14px;" id="payBillBtn">
          <i class="fa-solid fa-arrow-right"></i> Lanjut ke Pembayaran
        </button>
      </div>
    `;
    document.getElementById("billResult").innerHTML = html;
    document.getElementById("payBillBtn").addEventListener("click", () => {
      openPaymentModal({
        category: bill.category,
        refId: bill.refId,
        desc: `${cfg.title} — ${bill.name}`,
        amount: total,
        meta: { periode: bill.period },
      });
    });
  }

  /* ------------------------------- SPP ------------------------------- */

  function bindSppForm() {
    document.getElementById("nimForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("nimInput");
      const val = input.value.trim();
      const errEl = document.getElementById("nimInputError");
      errEl.textContent = "";
      input.classList.remove("is-invalid");

      if (!val) { errEl.textContent = "NIM wajib diisi."; input.classList.add("is-invalid"); return; }
      if (!isValidNIM(val)) { errEl.textContent = "Format NIM tidak valid (9–12 digit angka)."; input.classList.add("is-invalid"); return; }

      const btn = document.getElementById("checkNimBtn");
      setBtnLoading(btn, true, "Mencari...");
      document.getElementById("sppResult").innerHTML = "";

      sleep(700).then(() => {
        setBtnLoading(btn, false, '<i class="fa-solid fa-magnifying-glass"></i> Lihat Tagihan');
        const data = sppData[val];
        if (!data) {
          errEl.textContent = "NIM tidak terdaftar dalam sistem akademik.";
          input.classList.add("is-invalid");
          showToast("NIM tidak ditemukan.", "error");
          return;
        }
        state.currentNim = val;
        state.selectedCicilan = new Set();
        renderSppResult(val, data);
      });
    });

    document.getElementById("kodeForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("kodeInput").value.trim();
      const out = document.getElementById("kodeResult");
      if (!val) { out.innerHTML = `<p class="field-error">Masukkan kode tagihan terlebih dahulu.</p>`; return; }
      let found = null, ownerNim = null;
      for (const [nim, s] of Object.entries(sppData)) {
        const item = s.cicilan.find((c) => c.kode === val);
        if (item) { found = item; ownerNim = nim; break; }
      }
      if (!found) {
        out.innerHTML = `<p class="field-error">Kode tagihan "${escapeHtml(val)}" tidak ditemukan.</p>`;
        return;
      }
      out.innerHTML = `
        <div class="detail-row"><span class="detail-row__label">No Tagihan</span><span class="detail-row__value">${found.kode}</span></div>
        <div class="detail-row"><span class="detail-row__label">Deskripsi</span><span class="detail-row__value">${escapeHtml(found.desc)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Semester</span><span class="detail-row__value">${escapeHtml(sppData[ownerNim].semester)}</span></div>
        <div class="detail-row"><span class="detail-row__label">Status</span><span class="detail-row__value">${found.status === "paid" ? "Lunas" : "Belum Lunas"}</span></div>
      `;
    });
  }

  function renderSppResult(nim, data) {
    const rows = data.cicilan.map((c) => {
      const paid = c.status === "paid";
      return `
        <label class="cicilan-item">
          <input type="checkbox" data-id="${c.id}" ${paid ? "disabled" : ""} ${state.selectedCicilan.has(c.id) ? "checked" : ""} />
          <div class="cicilan-item__body">
            <p class="cicilan-item__desc">${escapeHtml(c.desc)}</p>
            <span class="cicilan-item__meta">${c.kode} · ${paid ? '<span class="badge badge--success">Lunas</span>' : '<span class="badge badge--warn">Belum Lunas</span>'}</span>
          </div>
          <span class="cicilan-item__amount">${c.amount ? formatRupiah(c.amount) : "-"}</span>
        </label>
      `;
    }).join("");

    document.getElementById("sppResult").innerHTML = `
      <div class="card student-card">
        <p class="student-card__name">${escapeHtml(data.name)}</p>
        <p class="student-card__meta">${escapeHtml(data.prodi)} · NIM ${nim} · ${escapeHtml(data.semester)}</p>
      </div>
      <div class="card">${rows}</div>
      <div class="spp-summary">
        <div>
          <div style="font-size:11.5px;color:var(--color-text-muted);">Total terpilih</div>
          <div class="spp-summary__total" id="sppTotal">Rp0</div>
        </div>
        <button class="btn btn--primary" id="paySppBtn" disabled>Bayar Terpilih</button>
      </div>
    `;

    document.querySelectorAll('#sppResult input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = parseInt(cb.dataset.id, 10);
        if (cb.checked) state.selectedCicilan.add(id); else state.selectedCicilan.delete(id);
        updateSppTotal(data);
      });
    });

    document.getElementById("paySppBtn").addEventListener("click", () => {
      const items = data.cicilan.filter((c) => state.selectedCicilan.has(c.id));
      const total = items.reduce((s, c) => s + c.amount, 0);
      openPaymentModal({
        category: "spp",
        refId: nim,
        desc: `SPP · ${items.length} tagihan — ${data.name}`,
        amount: total,
        meta: { items: items.map((i) => i.desc) },
      });
    });
  }

  function updateSppTotal(data) {
    const items = data.cicilan.filter((c) => state.selectedCicilan.has(c.id));
    const total = items.reduce((s, c) => s + c.amount, 0);
    document.getElementById("sppTotal").textContent = formatRupiah(total);
    document.getElementById("paySppBtn").disabled = items.length === 0;
  }

  /* ------------------------------- PULSA & PAKET DATA ------------------------------- */

  function renderProviderGrid() {
    const grid = document.getElementById("providerGrid");
    grid.innerHTML = providers.map((p) => `
      <button type="button" class="provider-item" data-code="${p.code}" role="radio" aria-checked="false">
        <span class="provider-item__dot" style="background:${p.color}"></span>
        <span class="provider-item__name">${p.name}</span>
      </button>
    `).join("");
    grid.querySelectorAll(".provider-item").forEach((btn) => {
      btn.addEventListener("click", () => selectProvider(btn.dataset.code));
    });
  }

  function selectProvider(code) {
    state.pulsa.provider = code;
    document.querySelectorAll(".provider-item").forEach((el) => {
      const sel = el.dataset.code === code;
      el.classList.toggle("is-selected", sel);
      el.setAttribute("aria-checked", sel);
    });
  }

  function renderNominalGrid() {
    const grid = document.getElementById("nominalWrap");
    grid.innerHTML = pulsaNominal.map((n) => `
      <button type="button" class="nominal-item" data-val="${n}" role="radio" aria-checked="false">${formatRupiah(n)}</button>
    `).join("");
    grid.querySelectorAll(".nominal-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.pulsa.nominal = parseInt(btn.dataset.val, 10);
        document.getElementById("customNominal").value = "";
        grid.querySelectorAll(".nominal-item").forEach((b) => { b.classList.toggle("is-selected", b === btn); b.setAttribute("aria-checked", b === btn); });
      });
    });
  }

  function renderDataPackages() {
    const wrap = document.getElementById("dataPackageWrap");
    wrap.innerHTML = dataPackages.map((p) => `
      <button type="button" class="datapkg-item" data-id="${p.id}" role="radio" aria-checked="false">
        <span><strong>${p.name}</strong><span>${p.quota}</span></span>
        <span class="datapkg-item__price">${formatRupiah(p.price)}</span>
      </button>
    `).join("");
    wrap.querySelectorAll(".datapkg-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.pulsa.dataPackage = btn.dataset.id;
        wrap.querySelectorAll(".datapkg-item").forEach((b) => { b.classList.toggle("is-selected", b === btn); b.setAttribute("aria-checked", b === btn); });
      });
    });
  }

  function bindPulsaForm() {
    const phoneInput = document.getElementById("phoneInput");
    phoneInput.addEventListener("input", debounce(() => {
      const val = phoneInput.value.trim();
      if (val.length >= 4) {
        const detected = detectProvider(val);
        if (detected) selectProvider(detected);
      }
    }, 250));

    document.getElementById("modeBtnPulsa").addEventListener("click", () => setPulsaMode("pulsa"));
    document.getElementById("modeBtnData").addEventListener("click", () => setPulsaMode("data"));

    document.getElementById("customNominal").addEventListener("input", (e) => {
      const val = parseInt(e.target.value, 10);
      if (val > 0) {
        state.pulsa.nominal = val;
        document.querySelectorAll(".nominal-item").forEach((b) => { b.classList.remove("is-selected"); b.setAttribute("aria-checked", "false"); });
      } else {
        state.pulsa.nominal = null;
      }
    });

    document.getElementById("pulsaForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const phone = phoneInput.value.trim();
      const errEl = document.getElementById("phoneInputError");
      errEl.textContent = "";
      phoneInput.classList.remove("is-invalid");

      if (!phone) { errEl.textContent = "Nomor HP wajib diisi."; phoneInput.classList.add("is-invalid"); return; }
      if (!isValidPhone(phone)) { errEl.textContent = "Nomor HP tidak valid (10–13 digit, diawali 08)."; phoneInput.classList.add("is-invalid"); return; }
      if (!state.pulsa.provider) { showToast("Pilih provider terlebih dahulu.", "error"); return; }

      let desc, amount;
      const providerName = providers.find((p) => p.code === state.pulsa.provider).name;
      if (state.pulsa.mode === "pulsa") {
        if (!state.pulsa.nominal) { showToast("Pilih nominal pulsa terlebih dahulu.", "error"); return; }
        desc = `Isi Pulsa ${providerName}`;
        amount = state.pulsa.nominal;
      } else {
        if (!state.pulsa.dataPackage) { showToast("Pilih paket data terlebih dahulu.", "error"); return; }
        const pkg = dataPackages.find((p) => p.id === state.pulsa.dataPackage);
        desc = `${pkg.name} · ${providerName}`;
        amount = pkg.price;
      }

      openPaymentModal({ category: "pulsa", refId: phone, desc, amount, meta: { provider: providerName } });
    });
  }

  function setPulsaMode(mode) {
    state.pulsa.mode = mode;
    document.getElementById("modeBtnPulsa").classList.toggle("is-active", mode === "pulsa");
    document.getElementById("modeBtnData").classList.toggle("is-active", mode === "data");
    document.getElementById("nominalWrap").hidden = mode !== "pulsa";
    document.getElementById("dataPackageWrap").hidden = mode !== "data";
  }

  /* ------------------------------- PAYMENT MODAL ------------------------------- */

  function openPaymentModal(info) {
    state.pendingPayment = info;
    state.selectedMethod = null;
    state.selectedBank = null;
    clearInterval(state.qrisTimer);

    const body = document.getElementById("modalPaymentBody");
    body.innerHTML = `
      <div class="detail-row"><span class="detail-row__label">Deskripsi</span><span class="detail-row__value">${escapeHtml(info.desc)}</span></div>
      <div class="detail-row detail-row--total"><span class="detail-row__label">Total Bayar</span><span class="detail-row__value">${formatRupiah(info.amount)}</span></div>
      <div class="method-grid" id="methodGrid">
        <button type="button" class="method-option" data-method="va">
          <span class="method-option__icon"><i class="fa-solid fa-building-columns"></i></span>
          <span class="method-option__text"><strong>Virtual Account</strong><span>Transfer via VA bank pilihanmu</span></span>
        </button>
        <button type="button" class="method-option" data-method="qris">
          <span class="method-option__icon"><i class="fa-solid fa-qrcode"></i></span>
          <span class="method-option__text"><strong>QRIS</strong><span>Scan QR pakai e-wallet / m-banking</span></span>
        </button>
        <button type="button" class="method-option" data-method="teller">
          <span class="method-option__icon"><i class="fa-solid fa-shop"></i></span>
          <span class="method-option__text"><strong>Bayar di Teller/Kasir</strong><span>Alfamart, Indomaret, Kantor Pos</span></span>
        </button>
      </div>
      <div id="methodDetailArea"></div>
      <p class="field-error" id="paymentError" role="alert" aria-live="polite"></p>
    `;
    body.querySelectorAll(".method-option").forEach((btn) => {
      btn.addEventListener("click", () => selectMethod(btn.dataset.method));
    });
    openModal("modalPayment");
  }

  function selectMethod(method) {
    state.selectedMethod = method;
    state.selectedBank = null;
    document.querySelectorAll(".method-option").forEach((el) => el.classList.toggle("is-selected", el.dataset.method === method));
    document.getElementById("paymentError").textContent = "";
    const area = document.getElementById("methodDetailArea");

    if (method === "va") {
      area.innerHTML = `
        <p class="field-label" style="margin-top:14px;">Pilih Bank</p>
        <div class="tabs" id="bankTabs">
          ${BANK_LIST.map((b) => `<button type="button" class="tab-btn" data-bank="${b.code}">${b.name}</button>`).join("")}
        </div>
        <div id="vaBoxWrap"></div>
        <button type="button" class="btn btn--primary btn--block" id="confirmPayBtn" style="margin-top:14px;" disabled>Bayar Sekarang</button>
      `;
      area.querySelectorAll("[data-bank]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedBank = btn.dataset.bank;
          area.querySelectorAll("[data-bank]").forEach((b) => b.classList.toggle("is-active", b === btn));
          const bank = BANK_LIST.find((b) => b.code === state.selectedBank);
          const va = generateVA(bank.prefix);
          document.getElementById("vaBoxWrap").innerHTML = `
            <div class="va-box">
              <div style="font-size:11.5px;color:var(--color-text-muted);">Nomor Virtual Account ${bank.name}</div>
              <div class="va-box__number">${va}</div>
              <div class="va-box__copy">Salin nomor ini ke aplikasi m-banking ${bank.name} kamu</div>
              <ol class="va-steps">
                <li>Buka aplikasi m-banking ${bank.name}</li>
                <li>Pilih menu Transfer → Virtual Account</li>
                <li>Masukkan nomor VA di atas & konfirmasi nominal</li>
                <li>Selesaikan pembayaran sebelum jatuh tempo</li>
              </ol>
            </div>
          `;
          document.getElementById("confirmPayBtn").disabled = false;
        });
      });
      area.querySelector("#confirmPayBtn").addEventListener("click", () => runPayment("Virtual Account " + (BANK_LIST.find(b=>b.code===state.selectedBank)?.name || "")));
    }

    if (method === "qris") {
      area.innerHTML = `
        <div class="qris-box">
          <div class="qris-box__code" id="qrisCodeBox"></div>
          <p class="qris-timer" id="qrisTimerText">05:00</p>
          <p style="font-size:12px;color:var(--color-text-muted);text-align:center;">Scan QR menggunakan aplikasi e-wallet atau m-banking mana pun</p>
          <button type="button" class="btn btn--primary btn--block" id="confirmPayBtn">Saya Sudah Bayar</button>
        </div>
      `;
      const qrPayload = `BAYARKITA|${state.pendingPayment.category}|${state.pendingPayment.refId}|${state.pendingPayment.amount}`;
      try {
        // eslint-disable-next-line no-undef
        new QRCode(document.getElementById("qrisCodeBox"), { text: qrPayload, width: 168, height: 168, colorDark: "#0f5c52" });
      } catch (err) {
        document.getElementById("qrisCodeBox").innerHTML = '<i class="fa-solid fa-qrcode" style="font-size:100px;color:#0f5c52;"></i>';
      }
      let secondsLeft = 300;
      state.qrisTimer = setInterval(() => {
        secondsLeft--;
        const m = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
        const s = String(secondsLeft % 60).padStart(2, "0");
        const timerEl = document.getElementById("qrisTimerText");
        if (timerEl) timerEl.textContent = `${m}:${s}`;
        if (secondsLeft <= 0) {
          clearInterval(state.qrisTimer);
          document.getElementById("paymentError").textContent = "Waktu pembayaran QRIS habis. Silakan ulangi.";
        }
      }, 1000);
      area.querySelector("#confirmPayBtn").addEventListener("click", () => runPayment("QRIS"));
    }

    if (method === "teller") {
      const code = generatePaymentCode();
      area.innerHTML = `
        <div class="payment-code">${code}</div>
        <p style="font-size:11.5px;color:var(--color-text-muted);text-align:center;margin:8px 0 0;">Tunjukkan kode ini ke kasir</p>
        <div class="teller-list">
          ${TELLER_LOCATIONS.map((t) => `<div class="teller-item"><strong>${t.name}</strong>${t.desc}</div>`).join("")}
        </div>
        <button type="button" class="btn btn--primary btn--block" id="confirmPayBtn" style="margin-top:14px;">Konfirmasi Sudah Bayar</button>
      `;
      area.querySelector("#confirmPayBtn").addEventListener("click", () => runPayment("Teller/Kasir"));
    }
  }

  function runPayment(methodLabel) {
    if (!state.selectedMethod) {
      document.getElementById("paymentError").textContent = "Silakan pilih metode pembayaran terlebih dahulu.";
      return;
    }
    const info = state.pendingPayment;
    if (getBalance() < info.amount) {
      document.getElementById("paymentError").textContent = "Saldo BayarKita tidak mencukupi untuk transaksi ini.";
      showToast("Saldo tidak mencukupi.", "error");
      return;
    }

    clearInterval(state.qrisTimer);
    closeModal("modalPayment");
    showLoading("Memproses pembayaran...");

    sleep(1300).then(() => {
      hideLoading();
      deductBalance(info.amount);
      const trx = {
        id: generateTrxId(),
        category: info.category,
        refId: info.refId,
        desc: info.desc,
        amount: info.amount,
        method: methodLabel,
        status: "success",
        timestamp: Date.now(),
      };
      saveTransaction(trx);
      renderBalance();
      renderReceipt(trx);
      openModal("modalReceipt");
      showToast("Pembayaran berhasil!", "success");
    });
  }

  /* ------------------------------- RECEIPT ------------------------------- */

  const CATEGORY_LABEL = {
    pln: "Listrik PLN", pdam: "PDAM", internet: "Internet", seminar: "Seminar/Event",
    spp: "SPP / Biaya Kuliah", pulsa: "Pulsa & Paket Data",
  };
  const CATEGORY_ICON = {
    pln: "fa-bolt", pdam: "fa-droplet", internet: "fa-wifi", seminar: "fa-ticket",
    spp: "fa-graduation-cap", pulsa: "fa-signal",
  };

  function renderReceipt(trx) {
    document.getElementById("modalReceiptBody").innerHTML = `
      <div class="receipt">
        <div class="receipt__brand">
          <span class="app-logo" style="margin:0 auto 8px;"><i class="fa-solid fa-wallet"></i></span>
          <div class="app-logo__text" style="font-family:var(--font-body);">Bayar<em>Kita</em></div>
        </div>
        <div class="receipt__status">
          <i class="fa-solid fa-circle-check"></i>
          <h2>Pembayaran Berhasil</h2>
          <p>${formatDateTime(trx.timestamp)}</p>
        </div>
        <div class="receipt__divider"></div>
        <div class="receipt-row"><span class="receipt-row__label">ID Transaksi</span><span>${trx.id}</span></div>
        <div class="receipt-row"><span class="receipt-row__label">Kategori</span><span>${CATEGORY_LABEL[trx.category]}</span></div>
        <div class="receipt-row"><span class="receipt-row__label">No. Referensi</span><span>${trx.refId}</span></div>
        <div class="receipt-row"><span class="receipt-row__label">Deskripsi</span><span style="text-align:right;max-width:60%;">${escapeHtml(trx.desc)}</span></div>
        <div class="receipt-row"><span class="receipt-row__label">Metode</span><span>${trx.method}</span></div>
        <div class="receipt__divider"></div>
        <div class="receipt__total"><span>Total Dibayar</span><span>${formatRupiah(trx.amount)}</span></div>
        <div class="receipt__actions no-print">
          <button class="btn btn--ghost" id="printReceiptBtn" type="button"><i class="fa-solid fa-print"></i> Cetak Struk</button>
          <button class="btn btn--primary" id="doneReceiptBtn" type="button">Selesai</button>
        </div>
      </div>
    `;
    document.getElementById("printReceiptBtn").addEventListener("click", () => window.print());
    document.getElementById("doneReceiptBtn").addEventListener("click", () => {
      closeModal("modalReceipt");
      resetBillForm();
      document.getElementById("sppResult").innerHTML = "";
      state.currentNim = null;
      state.selectedCicilan = new Set();
      document.getElementById("nimInput").value = "";
      document.getElementById("phoneInput").value = "";
      switchView("dashboard");
    });
  }

  function trxCardHtml(trx) {
    return `
      <div class="trx-card">
        <span class="trx-card__icon"><i class="fa-solid ${CATEGORY_ICON[trx.category] || "fa-receipt"}"></i></span>
        <div class="trx-card__body">
          <p class="trx-card__title">${escapeHtml(trx.desc)}</p>
          <span class="trx-card__meta">${formatDateTime(trx.timestamp)} · ${trx.method}</span>
        </div>
        <span class="trx-card__amount">${formatRupiah(trx.amount)}</span>
      </div>
    `;
  }

  /* ------------------------------- RIWAYAT ------------------------------- */

  function bindRiwayat() {
    document.getElementById("filterKategori").addEventListener("change", renderRiwayat);
    document.getElementById("clearHistoryBtn").addEventListener("click", () => {
      if (!getTransactions().length) { showToast("Riwayat sudah kosong.", "info"); return; }
      document.getElementById("modalConfirmText").textContent = "Semua riwayat transaksi akan dihapus permanen. Lanjutkan?";
      openModal("modalConfirm");
      const yesBtn = document.getElementById("modalConfirmYes");
      const handler = () => {
        clearTransactions();
        renderRiwayat();
        renderRecentTrx();
        closeModal("modalConfirm");
        showToast("Riwayat transaksi dihapus.", "success");
        yesBtn.removeEventListener("click", handler);
      };
      yesBtn.addEventListener("click", handler);
    });
  }

  function renderRiwayat() {
    const filter = document.getElementById("filterKategori").value;
    let list = getTransactions();
    if (filter !== "all") list = list.filter((t) => t.category === filter);
    const wrap = document.getElementById("riwayatList");
    const empty = document.getElementById("riwayatEmpty");
    if (!list.length) {
      wrap.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    wrap.innerHTML = list.map(trxCardHtml).join("");
  }

  /* ------------------------------- MODAL HELPERS ------------------------------- */

  function bindModals() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll(".modal-overlay").forEach((ov) => {
      ov.addEventListener("click", (e) => {
        if (e.target === ov) closeModal(ov.id);
      });
    });
  }

  function openModal(id) {
    document.getElementById(id).hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal(id) {
    document.getElementById(id).hidden = true;
    document.body.style.overflow = "";
    if (id === "modalPayment") clearInterval(state.qrisTimer);
  }

  function showLoading(text) {
    document.getElementById("loadingText").textContent = text;
    document.getElementById("loadingOverlay").hidden = false;
  }
  function hideLoading() {
    document.getElementById("loadingOverlay").hidden = true;
  }

  function setBtnLoading(btn, loading, label) {
    btn.disabled = loading;
    btn.innerHTML = loading ? `<i class="fa-solid fa-spinner fa-spin"></i> ${label}` : label;
  }

})();

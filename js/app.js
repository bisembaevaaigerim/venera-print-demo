{
  const $ = id => document.getElementById(id);
  const money = VP.calc.money;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const state = { cat: "all", cart: [], urgency: "normal" };
  let draft = null;
  let editIndex = -1;

  function fromPrice(s) {
    if (s.method === "piece") return "от " + money(Math.min(...s.variants.map(v => v.price))) + " / шт.";
    if (s.method === "sheet") return money(s.tariff) + " за лист " + s.sheetW / 10 + "×" + s.sheetH / 10 + " см";
    if (s.method === "roll" && s.unit === "m") return money(s.tariff) + " / пог. м";
    return money(s.tariff) + " / м²";
  }

  function renderCats() {
    $("cats").innerHTML = VP.categories.map(c =>
      `<button class="chip" type="button" data-cat="${c.id}" aria-pressed="${c.id === state.cat}">${esc(c.name)}</button>`
    ).join("");
  }

  function renderGrid() {
    const list = VP.services.filter(s => state.cat === "all" || s.cat === state.cat);
    $("grid").innerHTML = list.map(s => `
      <button class="svc" type="button" data-svc="${s.id}">
        <span class="tag">${esc(s.tag)}</span>
        <h3>${esc(s.name)}</h3>
        <p>${esc(s.text)}</p>
        <span class="from">${esc(fromPrice(s))}</span>
      </button>`).join("");
  }

  function urgencyObj() {
    return VP.urgency.find(u => u.id === state.urgency) || VP.urgency[0];
  }

  function computed() {
    return state.cart.map(c => VP.calc.item(c)).filter(r => r.ok);
  }

  function totals() {
    const items = computed();
    const u = urgencyObj();
    const subtotal = items.reduce((a, i) => a + i.total, 0);
    const total = Math.round(subtotal * u.mult);
    const date = VP.schedule.ready(items.map(i => i.service), u.mode);
    return { items, u, subtotal, total, extra: total - subtotal, date };
  }

  function describe(r) {
    const parts = [];
    if (r.variant) parts.push(r.variant.name);
    if (r.w && r.h) parts.push(r.w + "×" + r.h + " мм");
    parts.push(r.qty + " шт.");
    r.extras.forEach(e => parts.push(e.name.toLowerCase()));
    return parts.join(" · ");
  }

  function renderOrder() {
    const t = totals();
    $("cart").innerHTML = t.items.length ? t.items.map((r, i) => `
      <li>
        <span class="nm">${esc(r.service.name)}</span>
        <span class="pr">${money(r.total)}</span>
        <span class="ds">${esc(describe(r))}</span>
        <span class="acts"><button type="button" data-edit="${i}">Изменить</button><button type="button" data-del="${i}">Удалить</button></span>
      </li>`).join("") : `<li class="empty">Пока пусто. Выберите услугу слева, посчитайте и добавьте в заявку.</li>`;

    $("urg").innerHTML = VP.urgency.map(u =>
      `<button type="button" data-urg="${u.id}" aria-pressed="${u.id === state.urgency}">${esc(u.name)}<span>${esc(u.note)}</span></button>`
    ).join("");

    $("ready").textContent = t.date ? "Готово: " + VP.schedule.label(t.date) : "Добавьте услугу, чтобы увидеть срок";
    $("subtotal").textContent = money(t.subtotal);
    $("extra").textContent = money(t.extra);
    $("total").textContent = money(t.total);
    $("mtotal").textContent = money(t.total);
    $("send").disabled = !t.items.length;
    $("mbar").classList.toggle("on", t.items.length > 0);
    document.body.classList.toggle("hasbar", t.items.length > 0);
    window.claude?.hot?.snapshot?.(() => ({ app: { cat: state.cat, cart: state.cart, urgency: state.urgency } }));
  }

  function layoutSvg(l) {
    if (!l) return "";
    const W = 300;
    if (l.kind === "sheet") {
      const k = W / l.W;
      const H = l.H * k;
      const max = 900;
      let cells = "";
      let n = 0;
      for (let r = 0; r < l.rows && n < max; r++) {
        for (let c = 0; c < l.cols && n < max; c++, n++) {
          const x = c * (l.a + l.gap) * k, y = r * (l.b + l.gap) * k;
          cells += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(l.a * k, .6).toFixed(1)}" height="${Math.max(l.b * k, .6).toFixed(1)}" rx="1" fill="#ec1c7e"/>`;
        }
      }
      return `<svg viewBox="-2 -2 ${W + 4} ${H + 4}" aria-label="Раскладка на листе"><rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff14" stroke="#ffffff55"/>${cells}</svg>
        <div class="muted" style="margin-top:8px">На листе ${l.per} шт. (${l.cols} × ${l.rows}). Нужно листов: ${VP.calc.num(l.sheets)}</div>`;
    }
    const k = W / l.W;
    const shownRows = Math.min(l.rows, Math.max(1, Math.floor(260 / Math.max((l.b + l.gap) * k, 1))));
    const H = Math.min(l.length * k, shownRows * (l.b + l.gap) * k) + 4;
    let cells = "";
    let n = 0;
    for (let r = 0; r < shownRows; r++) {
      for (let c = 0; c < l.cols && n < 600; c++, n++) {
        const x = c * (l.a + l.gap) * k, y = r * (l.b + l.gap) * k;
        cells += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(l.a * k, .6).toFixed(1)}" height="${Math.max(l.b * k, .6).toFixed(1)}" rx="1" fill="#22c3a0"/>`;
      }
    }
    return `<svg viewBox="-2 -2 ${W + 4} ${H + 4}" aria-label="Раскладка на рулоне"><rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff14" stroke="#ffffff55" stroke-dasharray="4 3"/>${cells}</svg>
      <div class="muted" style="margin-top:8px">Рулон ${VP.calc.num(l.W / 10)} см, в ряд ${l.cols} шт. Длина печати: ${VP.calc.num(l.length / 1000)} м</div>`;
  }

  function openCalc(id, index) {
    const s = VP.calc.service(id);
    editIndex = typeof index === "number" ? index : -1;
    const base = editIndex >= 0 ? state.cart[editIndex] : null;
    draft = base ? JSON.parse(JSON.stringify(base)) : {
      serviceId: s.id,
      variantId: s.variants ? s.variants[0].id : "",
      w: s.presets ? s.presets[0][0] : "",
      h: s.presets ? s.presets[0][1] : "",
      qty: s.method === "piece" ? 10 : 100,
      options: [],
      design: false
    };

    const variants = s.variants ? `<label>${s.method === "piece" ? "Вариант" : "Материал"}
      <select id="f-variant">${s.variants.map(v => `<option value="${v.id}" ${v.id === draft.variantId ? "selected" : ""}>${esc(v.name)}${v.price ? " — " + money(v.price) : ""}</option>`).join("")}</select></label>` : "";

    const size = s.method === "piece" ? "" : `
      <div class="two">
        <label>Ширина, мм<input type="number" id="f-w" min="1" inputmode="numeric" value="${esc(draft.w)}"></label>
        <label>Высота, мм<input type="number" id="f-h" min="1" inputmode="numeric" value="${esc(draft.h)}"></label>
      </div>
      <div class="mini">${(s.presets || []).map(p => `<button type="button" data-pw="${p[0]}" data-ph="${p[1]}">${p[0]}×${p[1]}</button>`).join("")}</div>`;

    const qtyPresets = s.method === "piece" ? [1, 10, 50, 100, 500] : [10, 50, 100, 500, 1000];
    const opts = (s.options || []).map(o => `
      <label class="check"><input type="checkbox" data-opt="${o.id}" ${draft.options.includes(o.id) ? "checked" : ""}>${esc(o.name)}<em>${optPrice(o)}</em></label>`).join("");

    $("ov").innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-title">
        <div class="mform">
          <div class="mtop"><div><h3 id="m-title">${esc(s.name)}</h3><div class="small">${esc(s.text)}</div></div><button class="x" type="button" data-close aria-label="Закрыть">×</button></div>
          ${variants}
          ${size}
          <label>Тираж, шт.<input type="number" id="f-qty" min="1" inputmode="numeric" value="${esc(draft.qty)}"></label>
          <div class="mini">${qtyPresets.map(q => `<button type="button" data-q="${q}">${q}</button>`).join("")}</div>
          ${opts ? `<div><div class="small">Опции</div>${opts}</div>` : ""}
          <label class="check"><input type="checkbox" id="f-design" ${draft.design ? "checked" : ""}>${esc(VP.designOption.name)}<em>+${money(VP.designOption.value)}</em></label>
        </div>
        <div class="res" id="res"></div>
      </div>`;
    $("ov").classList.remove("hide");
    document.body.style.overflow = "hidden";
    recalc();
    const first = $("f-w") || $("f-qty");
    first && first.focus();
  }

  function optPrice(o) {
    if (o.type === "percent") return "+" + o.value + "%";
    if (o.type === "perPiece") return "+" + money(o.value) + " / шт.";
    if (o.type === "perM2") return "+" + money(o.value) + " / м²";
    return "+" + money(o.value);
  }

  function closeCalc() {
    $("ov").classList.add("hide");
    $("ov").innerHTML = "";
    document.body.style.overflow = "";
    draft = null;
  }

  function readDraft() {
    if (!draft) return;
    if ($("f-variant")) draft.variantId = $("f-variant").value;
    if ($("f-w")) draft.w = $("f-w").value;
    if ($("f-h")) draft.h = $("f-h").value;
    draft.qty = $("f-qty").value;
    draft.options = [...document.querySelectorAll("[data-opt]")].filter(x => x.checked).map(x => x.dataset.opt);
    draft.design = $("f-design").checked;
  }

  function recalc() {
    readDraft();
    const r = VP.calc.item(draft);
    const u = urgencyObj();
    if (!r.ok) {
      $("res").innerHTML = `<div class="muted">Расчёт позиции</div><div class="warn">${esc(r.error)}</div>
        <button class="btn btn-pink" type="button" disabled>Добавить в заявку</button>`;
      return;
    }
    const date = VP.schedule.ready([r.service], u.mode);
    const lines = [`<div class="line"><span>Печать</span><span>${money(r.base)}</span></div>`]
      .concat(r.extras.map(e => `<div class="line"><span>${esc(e.name)}</span><span>${money(e.cost)}</span></div>`)).join("");
    $("res").innerHTML = `
      <div class="muted">Стоимость позиции</div>
      <div class="big">${money(r.total)}</div>
      <div class="muted">${VP.calc.num(r.perItem)} ₸ за шт. · ${esc(r.formula)}</div>
      ${lines}
      ${r.minApplied ? `<div class="warn">Минимальный заказ по этой услуге — ${money(r.service.minPrice)}</div>` : ""}
      ${r.layout ? `<div class="prev">${layoutSvg(r.layout)}</div>` : ""}
      <div class="line"><span>Готовность (${esc(u.name.toLowerCase())})</span><span>${esc(VP.schedule.label(date))}</span></div>
      <button class="btn btn-pink" type="button" id="add">${editIndex >= 0 ? "Сохранить изменения" : "Добавить в заявку"}</button>
      <span class="muted">Цены тестовые. Срочность выбирается в заявке.</span>`;
  }

  function addDraft() {
    readDraft();
    const r = VP.calc.item(draft);
    if (!r.ok) return;
    const item = { ...draft, qty: r.qty, w: r.w, h: r.h };
    if (editIndex >= 0) state.cart[editIndex] = item;
    else state.cart.push(item);
    closeCalc();
    renderOrder();
    toast(editIndex >= 0 ? "Позиция обновлена" : r.service.name + " добавлены в заявку");
  }

  let toastTimer;
  function toast(msg) {
    $("toast").textContent = msg;
    $("toast").classList.remove("hide");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.add("hide"), 2600);
  }

  async function submit(e) {
    e.preventDefault();
    const t = totals();
    const name = $("name").value;
    const phone = $("phone").value;
    const digits = phone.replace(/\D/g, "");
    if (!t.items.length) return ($("form-err").textContent = "Добавьте хотя бы одну услугу");
    if (name.trim().length < 2) return ($("form-err").textContent = "Укажите имя или компанию");
    if (digits.length < 10) return ($("form-err").textContent = "Укажите телефон полностью");
    $("form-err").textContent = "";
    const file = $("file").files[0];
    const order = VP.crm.build(t.items, { name, phone, comment: $("comment").value, fileName: file ? file.name : "" }, t.u, t.date, t.total);
    const res = await VP.crm.send(order);
    const text = VP.whatsapp.text(order, VP.schedule.label(t.date));
    showDone(order, text, res);
  }

  function showDone(order, text, res) {
    $("ov").innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="d-title" style="grid-template-columns:1fr;max-width:620px">
        <div class="mform">
          <div class="mtop"><div><h3 id="d-title">Заявка ${esc(order.number)} готова</h3><div class="small">${res.demo ? "CRM пока не подключена. Заявка собрана в формате CRM. Чтобы менеджер её получил, отправьте текст в WhatsApp." : res.ok ? "Заявка передана в CRM. Отправьте текст менеджеру в WhatsApp." : "CRM сейчас недоступна. Отправьте текст менеджеру в WhatsApp."}</div></div><button class="x" type="button" data-close aria-label="Закрыть">×</button></div>
          <div class="small">Последний шаг: откройте WhatsApp и нажмите «Отправить».</div>
          <textarea id="wa-text" readonly style="min-height:220px;font-size:14px">${esc(text)}</textarea>
          <div class="cta" style="display:flex;flex-wrap:wrap;gap:10px">
            <a class="btn btn-pink" href="${esc(VP.whatsapp.link(text))}" target="_blank" rel="noopener">Открыть WhatsApp</a>
            <button class="btn btn-ghost" type="button" id="copy">Скопировать текст</button>
          </div>
          <span class="small">Номер для заявок: ${esc(VP.config.whatsappLabel)} (тестовый)</span>
          ${order.client.fileName ? `<span class="small">Файл макета «${esc(order.client.fileName)}» отправьте в тот же чат.</span>` : ""}
        </div>
      </div>`;
    $("ov").classList.remove("hide");
    document.body.style.overflow = "hidden";
  }

  function fillStickers() {
    const colors = ["#ec1c7e", "#22c3a0", "#2c1554", "#ffb020", "#7a4ad8"];
    let out = "";
    let k = 0;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++, k++) {
        if (r === 4 && c === 3) continue;
        const x = 152 + c * 58, y = 94 + r * 58;
        const col = colors[(k * 3 + r) % colors.length];
        out += k % 3 === 1
          ? `<rect x="${x - 21}" y="${y - 21}" width="42" height="42" rx="10" fill="${col}"/><rect x="${x - 21}" y="${y - 21}" width="42" height="42" rx="10" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="0" opacity=".9"/>`
          : `<circle cx="${x}" cy="${y}" r="22" fill="${col}"/><circle cx="${x - 7}" cy="${y - 7}" r="6" fill="#fff" opacity=".35"/>`;
      }
    }
    const g = document.getElementById("stk");
    if (g) g.innerHTML = out;
  }

  document.addEventListener("click", e => {
    const t = e.target.closest("button,[data-close]");
    if (!t) {
      if (e.target.id === "ov") closeCalc();
      return;
    }
    if (t.dataset.cat) { state.cat = t.dataset.cat; renderCats(); renderGrid(); }
    if (t.dataset.svc) openCalc(t.dataset.svc);
    if (t.dataset.urg) { state.urgency = t.dataset.urg; renderOrder(); }
    if (t.dataset.del) { state.cart.splice(Number(t.dataset.del), 1); renderOrder(); }
    if (t.dataset.edit) openCalc(state.cart[Number(t.dataset.edit)].serviceId, Number(t.dataset.edit));
    if (t.hasAttribute("data-close")) closeCalc();
    if (t.dataset.pw) { $("f-w").value = t.dataset.pw; $("f-h").value = t.dataset.ph; recalc(); }
    if (t.dataset.q) { $("f-qty").value = t.dataset.q; recalc(); }
    if (t.id === "add") addDraft();
    if (t.id === "copy") {
      navigator.clipboard?.writeText($("wa-text").value).then(() => toast("Текст скопирован"), () => { $("wa-text").select(); toast("Выделите и скопируйте текст"); });
    }
  });

  $("ov").addEventListener("input", () => { if (draft) recalc(); });
  $("ov").addEventListener("change", () => { if (draft) recalc(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("ov").classList.contains("hide")) closeCalc(); });
  $("form").addEventListener("submit", submit);

  function start(data) {
    const saved = data && data.app;
    if (saved) {
      state.cat = saved.cat || "all";
      state.cart = Array.isArray(saved.cart) ? saved.cart : [];
      state.urgency = saved.urgency || "normal";
    } else {
      state.cart = [{ serviceId: "sticker", variantId: "gloss", w: 50, h: 50, qty: 100, options: [], design: false }];
    }
    const lvl = VP.schedule.level();
    $("load-label").textContent = lvl.label;
    $("load-dot").className = "dot " + VP.load.current;
    $("ready-dot").className = "dot " + VP.load.current;
    $("svc-count").textContent = VP.services.length;
    $("wa-label").textContent = VP.config.whatsappLabel;
    fillStickers();
    renderCats();
    renderGrid();
    renderOrder();
  }

  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}

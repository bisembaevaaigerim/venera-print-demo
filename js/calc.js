window.VP = window.VP || {};

VP.calc = (function () {
  const money = n => new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(Math.round(n)) + " ₸";
  const num = n => new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(n);

  function service(id) {
    return VP.services.find(s => s.id === id);
  }

  function variant(s, id) {
    if (!s.variants) return null;
    return s.variants.find(v => v.id === id) || s.variants[0];
  }

  function sheet(s, w, h, qty, mult) {
    const fit = (a, b) => {
      const cols = Math.floor((s.sheetW + s.gap) / (a + s.gap));
      const rows = Math.floor((s.sheetH + s.gap) / (b + s.gap));
      return { cols, rows, per: cols * rows, a, b };
    };
    const x = fit(w, h);
    const y = fit(h, w);
    const best = y.per > x.per ? y : x;
    if (best.per < 1) return { error: "Изделие больше листа " + s.sheetW + "×" + s.sheetH + " мм" };
    const tariff = s.tariff * mult;
    const sheets = qty / best.per;
    return {
      base: tariff / best.per * qty,
      layout: { kind: "sheet", W: s.sheetW, H: s.sheetH, cols: best.cols, rows: best.rows, a: best.a, b: best.b, gap: s.gap, per: best.per, sheets },
      formula: money(tariff) + " ÷ " + best.per + " шт. на листе × " + qty + " шт."
    };
  }

  function roll(s, w, h, qty, mult) {
    const fit = (a, b) => {
      if (a > s.rollW) return null;
      const cols = Math.max(1, Math.floor((s.rollW + s.gap) / (a + s.gap)));
      const rows = Math.ceil(qty / cols);
      const length = rows * b + (rows - 1) * s.gap;
      return { cols, rows, length, a, b };
    };
    const opts = [fit(w, h), fit(h, w)].filter(Boolean);
    if (!opts.length) return { error: "Изделие шире рулона " + num(s.rollW / 10) + " см. Менеджер предложит печать частями." };
    const best = opts.sort((p, q) => p.length - q.length)[0];
    const meters = best.length / 1000;
    const tariff = s.tariff * mult;
    const base = s.unit === "m" ? meters * tariff : meters * (s.rollW / 1000) * tariff;
    const what = s.unit === "m" ? num(meters) + " пог. м × " + money(tariff) : num(meters * s.rollW / 1000) + " м² × " + money(tariff);
    return {
      base,
      layout: { kind: "roll", W: s.rollW, cols: best.cols, rows: best.rows, a: best.a, b: best.b, gap: s.gap, length: best.length },
      formula: what
    };
  }

  function area(s, w, h, qty, mult) {
    const each = Math.max((w * h) / 1e6, s.minArea || 0);
    const tariff = s.tariff * mult;
    return {
      base: each * qty * tariff,
      layout: null,
      formula: num(each) + " м² × " + qty + " шт. × " + money(tariff) + "/м²"
    };
  }

  function piece(s, v, qty) {
    return {
      base: v.price * qty,
      layout: null,
      formula: money(v.price) + " × " + qty + " шт."
    };
  }

  function item(input) {
    const s = service(input.serviceId);
    if (!s) return { ok: false, error: "Услуга не найдена" };
    const qty = Math.floor(Number(input.qty));
    if (!(qty >= 1)) return { ok: false, error: "Укажите тираж от 1 шт." };
    const v = variant(s, input.variantId);
    const mult = v && v.mult ? v.mult : 1;
    let w = 0, h = 0, r;
    if (s.method === "piece") {
      r = piece(s, v, qty);
    } else {
      w = Number(input.w);
      h = Number(input.h);
      if (!(w > 0 && h > 0)) return { ok: false, error: "Укажите ширину и высоту в мм" };
      if (s.method === "sheet") r = sheet(s, w, h, qty, mult);
      if (s.method === "roll") r = roll(s, w, h, qty, mult);
      if (s.method === "area") r = area(s, w, h, qty, mult);
    }
    if (r.error) return { ok: false, error: r.error };

    const m2 = (w * h * qty) / 1e6;
    const chosen = (s.options || []).filter(o => (input.options || []).includes(o.id));
    const extras = chosen.map(o => {
      let cost = 0;
      if (o.type === "percent") cost = r.base * o.value / 100;
      if (o.type === "perPiece") cost = o.value * qty;
      if (o.type === "perM2") cost = o.value * m2;
      if (o.type === "fixed") cost = o.value;
      return { id: o.id, name: o.name, cost };
    });

    let sum = r.base + extras.reduce((a, e) => a + e.cost, 0);
    let minApplied = false;
    if (sum < s.minPrice) {
      sum = s.minPrice;
      minApplied = true;
    }
    if (input.design) {
      extras.push({ id: VP.designOption.id, name: VP.designOption.name, cost: VP.designOption.value });
      sum += VP.designOption.value;
    }
    const total = Math.round(sum);

    return {
      ok: true,
      service: s,
      variant: v,
      qty, w, h,
      base: r.base,
      extras,
      total,
      perItem: total / qty,
      minApplied,
      layout: r.layout,
      formula: r.formula
    };
  }

  return { item, service, variant, money, num };
})();

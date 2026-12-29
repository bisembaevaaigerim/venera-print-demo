window.VP = window.VP || {};

VP.crm = (function () {
  function number() {
    const d = new Date();
    const p = n => String(n).padStart(2, "0");
    return "W-" + p(d.getDate()) + p(d.getMonth() + 1) + "-" + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
  }

  function build(cart, client, urgency, readyDate, total) {
    return {
      number: number(),
      source: "website",
      stage: "Новый запрос",
      createdAt: new Date().toISOString(),
      client: {
        name: client.name.trim(),
        phone: client.phone.trim(),
        comment: client.comment.trim(),
        fileName: client.fileName || ""
      },
      urgency: { id: urgency.id, name: urgency.name, mult: urgency.mult },
      readyDate: VP.schedule.iso(readyDate),
      items: cart.map(i => ({
        service: i.service.id,
        name: i.service.name,
        variant: i.variant ? i.variant.name : "",
        width: i.w || null,
        height: i.h || null,
        qty: i.qty,
        options: i.extras.map(e => e.name),
        price: i.total,
        formula: i.formula
      })),
      subtotal: cart.reduce((a, i) => a + i.total, 0),
      total
    };
  }

  async function send(order) {
    if (!VP.config.crmEndpoint) {
      console.log("CRM demo order", order);
      return { ok: true, demo: true };
    }
    try {
      const res = await fetch(VP.config.crmEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
      });
      return { ok: res.ok, demo: false };
    } catch (e) {
      return { ok: false, demo: false };
    }
  }

  return { build, send };
})();

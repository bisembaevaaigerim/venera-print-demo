window.VP = window.VP || {};

VP.whatsapp = (function () {
  const m = n => VP.calc.money(n);

  function text(order, readyLabel) {
    const lines = [];
    lines.push("Здравствуйте! Заявка с сайта " + VP.config.company);
    lines.push("Номер: " + order.number);
    lines.push("");
    order.items.forEach((i, k) => {
      let row = (k + 1) + ". " + i.name;
      if (i.variant) row += " — " + i.variant;
      if (i.width && i.height) row += ", " + i.width + "×" + i.height + " мм";
      row += ", " + i.qty + " шт.";
      lines.push(row);
      if (i.options.length) lines.push("   Опции: " + i.options.join(", "));
      lines.push("   Цена: " + m(i.price));
      if (i.formula) lines.push("   Расчёт: " + i.formula);
    });
    lines.push("");
    lines.push("Сумма позиций: " + m(order.subtotal));
    lines.push("Срочность: " + order.urgency.name + (order.total !== order.subtotal ? " (+" + m(order.total - order.subtotal) + ")" : ""));
    lines.push("Готовность: " + readyLabel);
    lines.push("Итого: " + m(order.total));
    lines.push("");
    lines.push("Имя: " + order.client.name);
    lines.push("Телефон: " + order.client.phone);
    if (order.client.fileName) lines.push("Макет: " + order.client.fileName + " (отправлю файлом в этот чат)");
    if (order.client.comment) lines.push("Комментарий: " + order.client.comment);
    return lines.join("\n");
  }

  function link(message) {
    return "https://wa.me/" + VP.config.whatsapp + "?text=" + encodeURIComponent(message);
  }

  return { text, link };
})();

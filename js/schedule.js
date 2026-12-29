window.VP = window.VP || {};

VP.schedule = (function () {
  const level = () => VP.load.levels[VP.load.current] || VP.load.levels.medium;
  const isOff = d => VP.config.daysOff.includes(d.getDay());

  function days(s, mode) {
    const extra = level().extraDays;
    if (mode === "express") return Math.max(s.minDays, 1);
    if (mode === "urgent") return Math.max(s.minDays, s.baseDays + extra - 1);
    return s.baseDays + extra;
  }

  function start(now) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (now.getHours() >= VP.config.workdayEndsAt || isOff(d)) {
      d.setDate(d.getDate() + 1);
      while (isOff(d)) d.setDate(d.getDate() + 1);
    }
    return d;
  }

  function addWorkDays(from, n) {
    const d = new Date(from);
    let left = n;
    while (left > 0) {
      d.setDate(d.getDate() + 1);
      if (!isOff(d)) left--;
    }
    return d;
  }

  function ready(services, mode, now) {
    if (!services.length) return null;
    const n = Math.max(...services.map(s => days(s, mode)));
    return addWorkDays(start(now || new Date()), n);
  }

  function label(date, now) {
    if (!date) return "—";
    const t = now || new Date();
    const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    const diff = Math.round((date - today) / 86400000);
    const full = date.toLocaleDateString("ru-RU", { weekday: "short", day: "numeric", month: "long" });
    if (diff === 0) return "Сегодня, " + full;
    if (diff === 1) return "Завтра, " + full;
    return full.charAt(0).toUpperCase() + full.slice(1);
  }

  function iso(date) {
    if (!date) return "";
    const p = n => String(n).padStart(2, "0");
    return date.getFullYear() + "-" + p(date.getMonth() + 1) + "-" + p(date.getDate());
  }

  return { ready, label, iso, level };
})();

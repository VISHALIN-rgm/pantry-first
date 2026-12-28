(function (root) {
  "use strict";

  const dayMs = 86_400_000;
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  function calendarDay(value) {
    if (typeof value !== "string" || !datePattern.test(value) || value.startsWith("0000")) {
      return NaN;
    }
    const ms = Date.parse(value + "T00:00:00Z");
    return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value
      ? ms / dayMs
      : NaN;
  }

  function localDate(now = new Date()) {
    const parts = [now.getFullYear(), now.getMonth() + 1, now.getDate()];
    return parts.map((part, index) => String(part).padStart(index === 0 ? 4 : 2, "0")).join("-");
  }

  function dateOffset(date, days) {
    return new Date((calendarDay(date) + days) * dayMs).toISOString().slice(0, 10);
  }

  function validateEntry(input) {
    const name = input.name.trim();
    const quantity = input.quantity.trim();
    if (!name || name.length > 80) throw new Error("Enter an ingredient name up to 80 characters.");
    if (quantity.length > 40) throw new Error("Keep the quantity to 40 characters.");
    if (!Number.isFinite(calendarDay(input.date))) throw new Error("Enter a valid reminder date.");
    return { name, quantity, date: input.date };
  }

  function status(date, today) {
    const days = calendarDay(date) - calendarDay(today);
    if (days < 0) return { group: "past", label: Math.abs(days) + "d past reminder" };
    if (days === 0) return { group: "soon", label: "Use today" };
    if (days <= 3) return { group: "soon", label: "Use in " + days + "d" };
    return { group: "later", label: "Use later" };
  }

  function ordered(entries) {
    return [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
  }

  function decodeInventory(raw) {
    if (raw === null) return [];
    const entries = JSON.parse(raw);
    if (!Array.isArray(entries)) throw new Error("Invalid inventory.");
    const ids = new Set();
    return entries.map((entry) => {
      if (!entry || typeof entry.id !== "string" || !entry.id || ids.has(entry.id)) {
        throw new Error("Invalid inventory entry.");
      }
      ids.add(entry.id);
      const clean = { id: entry.id, ...validateEntry(entry) };
      if (entry.outcome === undefined && entry.closedOn === undefined) return clean;
      if (!["used", "discarded"].includes(entry.outcome) ||
          !Number.isFinite(calendarDay(entry.closedOn))) {
        throw new Error("Invalid inventory history.");
      }
      return { ...clean, outcome: entry.outcome, closedOn: entry.closedOn };
    });
  }

  const pantry = { localDate, dateOffset, validateEntry, status, ordered, decodeInventory };
  if (typeof module !== "undefined" && module.exports) module.exports = pantry;
  else root.Pantry = pantry;
})(globalThis);

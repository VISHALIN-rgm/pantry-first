"use strict";

const storageKey = "pantry-first.inventory.v1";
const form = document.querySelector("#entry-form");
const fields = form.elements;
const list = document.querySelector("#inventory");
const historyList = document.querySelector("#history");
const historySummary = document.querySelector("#history-summary");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const warning = document.querySelector("#storage-warning");
const formTitle = document.querySelector("#form-title");
const inventoryTitle = document.querySelector("#inventory-title");
const save = document.querySelector("#save");
const cancel = document.querySelector("#cancel");
const demo = document.querySelector("#demo");
let entries = [];
let editing = null;
let raw = null;
let canOverwrite = true;
let renderedDate;

function updateFromStorage() {
  try {
    const current = localStorage.getItem(storageKey);
    try {
      entries = Pantry.decodeInventory(current);
      raw = current;
      canOverwrite = true;
      warning.hidden = true;
    } catch {
      canOverwrite = false;
      warning.textContent = "Saved inventory could not be read. Changes are temporary to protect the saved copy.";
      warning.hidden = false;
    }
  } catch {
    warning.textContent = "Browser storage is unavailable. Changes may be lost when you close this page.";
    warning.hidden = false;
  }
}

function commit(next) {
  if (canOverwrite) {
    try {
      if (localStorage.getItem(storageKey) !== raw) {
        updateFromStorage();
        resetForm();
        render();
        message.textContent = "Inventory changed in another tab. Check the latest list and try again.";
        return false;
      }
      const serialized = JSON.stringify(next);
      localStorage.setItem(storageKey, serialized);
      raw = serialized;
      warning.hidden = true;
    } catch {
      warning.textContent = "Could not save to browser storage. Changes may be lost when you close this page.";
      warning.hidden = false;
    }
  }
  entries = next;
  render();
  return true;
}

function resetForm() {
  editing = null;
  form.reset();
  fields.date.value = Pantry.localDate();
  formTitle.textContent = "Add an ingredient";
  save.textContent = "Add ingredient";
  cancel.hidden = true;
}

function startEdit(entry) {
  editing = entry.id;
  fields.name.value = entry.name;
  fields.quantity.value = entry.quantity;
  fields.date.value = entry.date;
  formTitle.textContent = "Edit ingredient";
  save.textContent = "Save changes";
  cancel.hidden = false;
  fields.name.focus();
}

function action(label, name, handler) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "secondary";
  button.textContent = label;
  button.setAttribute("aria-label", label + " " + name);
  button.addEventListener("click", handler);
  return button;
}

function closeEntry(entry, outcome) {
  const closed = { ...entry, outcome, closedOn: Pantry.localDate() };
  if (!commit(entries.map((item) => item.id === entry.id ? closed : item))) return;
  if (editing === entry.id) resetForm();
  message.textContent = entry.name + (outcome === "used" ? " marked as used." : " marked as discarded.");
  inventoryTitle.focus();
}

function renderHistory(closedEntries) {
  const sorted = [...closedEntries].reverse().sort((a, b) => b.closedOn.localeCompare(a.closedOn));
  const rows = sorted.map((entry) => {
    const row = document.createElement("li");
    const item = document.createElement("div");
    item.className = "item";
    const name = document.createElement("strong");
    name.textContent = entry.name;
    const details = document.createElement("span");
    const label = entry.outcome === "used" ? "Used" : "Discarded";
    details.textContent = [entry.quantity, label + " " + entry.closedOn].filter(Boolean).join(" · ");
    item.append(name, details);
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(action("Restore", entry.name, () => {
      const { outcome, closedOn, ...active } = entry;
      if (!commit(entries.map((item) => item.id === entry.id ? active : item))) return;
      message.textContent = "Restored " + entry.name + " to your inventory.";
      inventoryTitle.focus();
    }));
    row.append(item, actions);
    return row;
  });
  const used = sorted.filter((entry) => entry.outcome === "used").length;
  historySummary.textContent = sorted.length
    ? used + " marked used · " + (sorted.length - used) + " marked discarded"
    : "Ingredients appear here when you mark them as used or discarded.";
  historyList.replaceChildren(...rows);
}

function render() {
  const today = Pantry.localDate();
  renderedDate = today;
  const rows = [];
  let priority = 0;
  const activeEntries = entries.filter((entry) => !entry.outcome);
  for (const entry of Pantry.ordered(activeEntries)) {
    const dateStatus = Pantry.status(entry.date, today);
    if (dateStatus.group !== "later") priority++;
    const row = document.createElement("li");
    const item = document.createElement("div");
    item.className = "item";
    const name = document.createElement("strong");
    name.textContent = entry.name;
    const details = document.createElement("span");
    details.textContent = [entry.quantity, entry.date].filter(Boolean).join(" · ");
    item.append(name, details);
    const badge = document.createElement("span");
    badge.className = "status " + dateStatus.group;
    badge.textContent = dateStatus.label;
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(
      action("Edit", entry.name, () => startEdit(entry)),
      action("Use up", entry.name, () => closeEntry(entry, "used")),
      action("Discard", entry.name, () => closeEntry(entry, "discarded")),
      action("Remove", entry.name, () => {
        if (!commit(entries.filter((item) => item.id !== entry.id))) return;
        if (editing === entry.id) resetForm();
        message.textContent = "Removed " + entry.name + ".";
        inventoryTitle.focus();
      })
    );
    row.append(item, badge, actions);
    rows.push(row);
  }
  list.replaceChildren(...rows);
  demo.hidden = entries.length > 0;
  summary.textContent = activeEntries.length
    ? priority + " of " + activeEntries.length + " ingredients have reminders by the end of the next three days."
    : entries.length ? "Your inventory is empty. Add your next ingredient."
      : "Your inventory is empty. Add an ingredient or load a fictional demo.";
  renderHistory(entries.filter((entry) => entry.outcome));
}

function newId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (word) => word.toString(16)).join("-");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  let input;
  try {
    input = Pantry.validateEntry({
      name: fields.name.value,
      quantity: fields.quantity.value,
      date: fields.date.value
    });
  } catch (error) {
    message.textContent = error.message;
    return;
  }
  const entry = { id: editing ?? newId(), ...input };
  const next = editing ? entries.map((item) => item.id === editing ? entry : item) : [...entries, entry];
  if (!commit(next)) return;
  message.textContent = (editing ? "Updated " : "Added ") + entry.name + ".";
  resetForm();
  fields.name.focus();
});

cancel.addEventListener("click", () => {
  resetForm();
  fields.name.focus();
});

demo.addEventListener("click", () => {
  if (entries.length) return;
  const today = Pantry.localDate();
  const samples = [
    ["Spinach", "1 bag", -1],
    ["Chickpeas", "1 open can", 0],
    ["Carrots", "4", 2],
    ["Brown rice", "2 cups", 10]
  ];
  if (commit(samples.map(([name, quantity, offset]) => ({
    id: newId(), name, quantity, date: Pantry.dateOffset(today, offset)
  })))) {
    message.textContent = "Loaded four fictional ingredients.";
    inventoryTitle.focus();
  }
});

window.addEventListener("storage", (event) => {
  if (event.key !== null && event.key !== storageKey) return;
  updateFromStorage();
  resetForm();
  render();
  message.textContent = "Inventory refreshed from browser storage.";
});

window.addEventListener("focus", () => {
  if (Pantry.localDate() !== renderedDate) render();
});
updateFromStorage();
resetForm();
render();

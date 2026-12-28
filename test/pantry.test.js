const test = require("node:test");
const assert = require("node:assert/strict");
const { localDate, dateOffset, validateEntry, status, ordered, decodeInventory } = require("../pantry.js");

const example = { id: "one", name: "Spinach", quantity: "1 bag", date: "2028-02-29" };

test("validates and trims entries, including an optional quantity", () => {
  assert.deepEqual(validateEntry({ ...example, name: " Spinach ", quantity: " " }),
    { name: "Spinach", quantity: "", date: "2028-02-29" });
  assert.throws(() => validateEntry({ ...example, name: " " }), /ingredient/);
  assert.throws(() => validateEntry({ ...example, name: "a".repeat(81) }), /ingredient/);
  assert.throws(() => validateEntry({ ...example, quantity: "a".repeat(41) }), /quantity/);
});

test("rejects impossible or noncanonical dates", () => {
  for (const date of ["2027-02-29", "2028-04-31", "2028-2-29", "0000-01-01", ""]) {
    assert.throws(() => validateEntry({ ...example, date }), /reminder date/);
  }
});

test("uses local dates and counts across month and year boundaries", () => {
  assert.equal(localDate(new Date(2027, 11, 31, 23, 30)), "2027-12-31");
  assert.equal(dateOffset("2027-12-31", 1), "2028-01-01");
  assert.equal(dateOffset("2028-03-01", -1), "2028-02-29");
});

test("classifies past, today, three days out, and later", () => {
  const today = "2028-03-11";
  const expected = [
    { group: "past", label: "1d past reminder" },
    { group: "soon", label: "Use today" },
    { group: "soon", label: "Use in 3d" },
    { group: "later", label: "Use later" }
  ];
  assert.deepEqual([-1, 0, 3, 4].map((days) => status(dateOffset(today, days), today)), expected);
});

test("sorts by date and then name without changing the input", () => {
  const inventory = [example, { ...example, name: "Beans" }, { ...example, name: "Rice", date: "2028-02-20" }];
  assert.deepEqual(ordered(inventory).map(({ name }) => name), ["Rice", "Beans", "Spinach"]);
  assert.equal(inventory[0].name, "Spinach");
});

test("reads saved inventory and rejects malformed data and duplicate IDs", () => {
  assert.deepEqual(decodeInventory(null), []);
  assert.deepEqual(decodeInventory(JSON.stringify([example])), [example]);
  for (const raw of ["bad JSON", "{}", "[null]", JSON.stringify([example, example])]) {
    assert.throws(() => decodeInventory(raw));
  }
});

test("round-trips used and discarded entries alongside older inventory", () => {
  const archived = [
    { ...example, id: "two", outcome: "used", closedOn: "2028-03-01" },
    { ...example, id: "three", outcome: "discarded", closedOn: "2028-03-02" }
  ];
  assert.deepEqual(decodeInventory(JSON.stringify([example, ...archived])), [example, ...archived]);
  assert.throws(() => decodeInventory(JSON.stringify([{ ...example, outcome: "used" }])), /history/);
  assert.throws(() => decodeInventory(JSON.stringify([{ ...example, closedOn: "2028-03-01" }])), /history/);
});

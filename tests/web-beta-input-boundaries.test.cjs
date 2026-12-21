const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const source = fs.readFileSync(
  path.join(__dirname, "../lib/transactions/config.ts"),
  "utf8"
);

const javascript = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022
  }
}).outputText;

const moduleObject = { exports: {} };

new Function("module", "exports", javascript)(
  moduleObject,
  moduleObject.exports
);

const config = moduleObject.exports;

test("invalid dates fail safely", () => {
  assert.equal(config.isValidTransactionDate(null), false);
  assert.equal(config.isValidTransactionDate("2026-02-30"), false);
  assert.equal(config.isValidTransactionDate("2026-12-22"), true);
});

test("invalid amount input fails safely", () => {
  for (const value of [null, undefined, {}, 12]) {
    assert.equal(config.parseAmountToCents(value), null);
  }
  assert.equal(config.parseAmountToCents("0.29"), 29);
});

test("transaction text rejects invalid types and NUL", () => {
  assert.equal(config.isValidTransactionTitle(null), false);
  assert.equal(config.isValidTransactionTitle("A\0B"), false);
  assert.equal(config.isValidTransactionCategory(null), false);
  assert.equal(config.isValidTransactionCategory("A\0B"), false);
  assert.equal(config.isValidTransactionNotes(null), false);
  assert.equal(config.isValidTransactionNotes("A\0B"), false);
});

test("notes preserve the existing Unicode limit", () => {
  assert.equal(config.isValidTransactionNotes("a".repeat(2000)), true);
  assert.equal(config.isValidTransactionNotes("a".repeat(2001)), false);
  assert.equal(config.isValidTransactionNotes("😀".repeat(2000)), true);
});
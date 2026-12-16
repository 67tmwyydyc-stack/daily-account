const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

const source = fs.readFileSync(
  "lib/staff-claims/client-response.ts",
  "utf8"
);

const output = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;

const mod = { exports: {} };

new Function(
  "module",
  "exports",
  output
)(mod, mod.exports);

const { readClaimItems } = mod.exports;

assert.deepEqual(
  readClaimItems({ success: true, items: [] }),
  []
);

assert.deepEqual(
  readClaimItems({
    success: true,
    items: [{ id: "test" }],
  }),
  [{ id: "test" }]
);

for (const value of [
  null,
  {},
  [],
  { success: false, items: [] },
  { success: true, items: null },
  { success: true, items: [null] },
  { success: true, items: ["invalid"] },
  { success: true, items: [[]] },
]) {
  assert.throws(() => readClaimItems(value));
}

assert.throws(() =>
  readClaimItems({
    success: true,
    items: [{}, {}],
  }, 1)
);

console.log("PASS: 11 claim response tests");

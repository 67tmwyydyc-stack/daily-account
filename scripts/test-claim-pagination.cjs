const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

const source = fs.readFileSync(
  "lib/staff-claims/client-pagination.ts",
  "utf8"
);

const output = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;

const moduleObject = { exports: {} };

new Function(
  "module",
  "exports",
  output
)(moduleObject, moduleObject.exports);

const {
  createClaimListQuery,
} = moduleObject.exports;

assert.equal(
  createClaimListQuery({ page: 0 }),
  "limit=20&offset=0"
);

assert.equal(
  createClaimListQuery({ page: 1 }),
  "limit=20&offset=20"
);

assert.throws(() =>
  createClaimListQuery({ page: -1 })
);

assert.throws(() =>
  createClaimListQuery({ page: 101 })
);

assert.throws(() =>
  createClaimListQuery({ page: 1.5 })
);

assert.throws(() =>
  createClaimListQuery({
    page: 0,
    companyId: "invalid",
  })
);

const query = new URLSearchParams(
  createClaimListQuery({
    page: 0,
    companyId: "00000000-0000-4000-8000-000000000001",
  })
);

assert.equal(
  query.get("companyId"),
  "00000000-0000-4000-8000-000000000001"
);

console.log("PASS: 7 claim pagination tests");

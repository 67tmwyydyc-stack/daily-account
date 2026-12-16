const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

const source = fs.readFileSync(
  "lib/staff-claims/company-review-engine.ts", "utf8"
);

const output = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;

const mod = { exports: {} };

new Function("module", "exports", output)(mod, mod.exports);

const validate = mod.exports.validateCompanyDecision;

const base = {
  requestedCents: 10000,
  amount: "",
  reason: "Verified",
};

assert.equal(validate({
  ...base, decision: "approve"
}).approvedCents, 10000);

assert.equal(validate({
  ...base, decision: "partial", amount: "50.25"
}).approvedCents, 5025);

assert.equal(validate({
  ...base, decision: "reject"
}).approvedCents, 0);

assert.equal(validate({
  ...base, decision: "information"
}).approvedCents, 0);

for (const amount of [
  "0", "-1", "100", "100.01",
  "1e2", "2.999", "", "abc",
]) {
  assert.throws(() => validate({
    ...base, decision: "partial", amount,
  }));
}

for (const decision of ["reject", "partial", "information"]) {
  assert.throws(() => validate({
    ...base, decision, reason: "", amount: "20",
  }));
}

assert.throws(() => validate({
  ...base, decision: "approve", requestedCents: -1,
}));

assert.throws(() => validate({
  ...base, decision: "approve", reason: "x".repeat(2001),
}));

console.log("PASS: 17 company review tests");

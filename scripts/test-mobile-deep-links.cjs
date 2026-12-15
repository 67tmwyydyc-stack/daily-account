const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(
  "lib/mobile/deep-link.ts",
  "utf8"
);

const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;

const context = {
  exports: {},
};

vm.runInNewContext(compiled, context);

const validate =
  context.exports.validateNativeAppPath;

const id = "12345678-1234-1234-1234-123456789abc";

const allowed = [
  "/dashboard",
  "/account-books",
  "/my-claims",
  "/company-claims",
  `/account-books/${id}`,
  `/account-books/${id}/history`,
  `/account-books/${id}/reports`,
  `/account-books/${id}/scheduled-bills`,
];

const denied = [
  null,
  undefined,
  123,
  "",
  "//evil.example",
  "https://evil.example",
  "javascript:alert(1)",
  "/platform-admin",
  "/api/internal/security-health",
  "/account-books/invalid",
  "/account-books/../platform-admin",
  "/dashboard?redirect=evil",
  "/dashboard#test",
  "/%2f%2fevil.example",
  "/\\evil.example",
];

for (const path of allowed) {
  assert.equal(validate(path), path);
}

for (const path of denied) {
  assert.equal(validate(path), null);
}

console.log(
  `PASS: ${allowed.length + denied.length} deep-link tests`
);

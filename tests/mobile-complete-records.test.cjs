const test = require("node:test");
const assert = require("node:assert/strict");

const {
  requireCompleteRecords
} = require(
  "../.mobile-record-tests/complete-records.js"
);

test("complete records accepted", () => {
  assert.deepEqual(
    requireCompleteRecords([1, 2], 2, 1000),
    [1, 2]
  );
});

test("empty records accepted", () => {
  assert.deepEqual(
    requireCompleteRecords([], 0, 1000),
    []
  );
});

test("truncated records rejected", () => {
  assert.throws(
    () => requireCompleteRecords([1], 2, 1000)
  );
});

test("missing count rejected", () => {
  assert.throws(
    () => requireCompleteRecords([], null, 1000)
  );
});

test("maximum exceeded rejected", () => {
  assert.throws(
    () => requireCompleteRecords([1, 2], 2, 1)
  );
});

test("missing data rejected", () => {
  assert.throws(
    () => requireCompleteRecords(null, 0, 1000)
  );
});

test("invalid count rejected", () => {
  assert.throws(
    () => requireCompleteRecords([], -1, 1000)
  );
});
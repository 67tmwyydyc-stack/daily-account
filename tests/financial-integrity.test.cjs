const test = require("node:test");
const assert = require("node:assert/strict");

const {
  toCents,
  addCents,
  subtractCents,
  centsToDecimal,
} = require("../.financial-integrity-tests/money.js");

const {
  calculateFinancialTotals,
} = require("../.financial-integrity-tests/totals.js");

const {
  calculateBudgetProgress,
} = require("../.financial-integrity-tests/budget-progress.js");

const {
  calculateOutstanding,
} = require("../.financial-integrity-tests/outstanding.js");

test("exact decimal addition", () => {
  assert.equal(addCents(toCents("0.1"), toCents("0.2")), 30);
});

test("large transaction amount", () => {
  assert.equal(toCents("999999999.99"), 99999999999);
});

test("negative money conversion", () => {
  assert.equal(toCents("-123.45"), -12345);
});

test("invalid money rejected", () => {
  for (const value of ["", "1.001", "1e3", "NaN", Infinity]) {
    assert.throws(() => toCents(value));
  }
});

test("unsafe integer rejected", () => {
  for (const invalid of [null, false, [1], {}]) {
    assert.throws(() => toCents(invalid));
    assert.throws(() => subtractCents(30, invalid));
  }
  assert.throws(() => subtractCents(30, "1"));
  assert.equal(subtractCents(30, 29), 1);
  assert.throws(() => subtractCents(Number.MIN_SAFE_INTEGER, 1));
  assert.throws(() => addCents(Number.MAX_SAFE_INTEGER, 1));
});

test("decimal formatting", () => {
  assert.equal(centsToDecimal(105), "1.05");
  assert.equal(centsToDecimal(-105), "-1.05");
});

test("daily income and expenses", () => {
  assert.deepEqual(
    calculateFinancialTotals([
      { type: "income", amount: "100.10" },
      { type: "income", amount: "0.20" },
      { type: "expense", amount: "25.30" },
    ]),
    {
      incomeCents: 10030,
      expenseCents: 2530,
      netCents: 7500,
      transactionCount: 3,
    }
  );
});

test("empty accounting day", () => {
  assert.equal(calculateFinancialTotals([]).netCents, 0);
});

test("negative daily net income", () => {
  assert.equal(
    calculateFinancialTotals([
      { type: "expense", amount: "50" },
    ]).netCents,
    -5000
  );
});

test("invalid transaction rejected", () => {
  assert.throws(() => calculateFinancialTotals([
    { type: "income", amount: "-1" },
  ]));
});

test("budget remaining", () => {
  const result = calculateBudgetProgress("1000", "750");
  assert.equal(result.remainingCents, 25000);
  assert.equal(result.percentage, 75);
});

test("budget exceeded", () => {
  assert.equal(
    calculateBudgetProgress("1000", "1200").exceeded,
    true
  );
});

test("partial bill payment", () => {
  const result = calculateOutstanding("780", "300");
  assert.equal(result.outstandingCents, 48000);
  assert.equal(result.status, "partial");
});

test("fully paid bill", () => {
  assert.equal(
    calculateOutstanding("780", "780").status,
    "paid"
  );
});

test("overpayment rejected", () => {
  assert.throws(() => calculateOutstanding("780", "781"));
});

test("negative payment rejected", () => {
  assert.throws(() => calculateOutstanding("780", "-1"));
});
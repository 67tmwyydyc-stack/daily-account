const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = process.cwd();
const cache = new Map();

function load(file) {
    file = path.resolve(file);

    if (cache.has(file)) {
        return cache.get(file).exports;
    }

    const loadedModule = { exports: {} };
    cache.set(file, loadedModule);

    const source = fs.readFileSync(file, "utf8");

    const output = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2020
        }
    }).outputText;

    function localRequire(name) {
        if (name.startsWith("@/")) {
            return load(path.join(root, name.slice(2) + ".ts"));
        }

        if (name.startsWith(".")) {
            return load(path.resolve(
                path.dirname(file),
                name + ".ts"
            ));
        }

        throw new Error("UNEXPECTED_IMPORT: " + name);
    }

    new Function(
        "require",
        "module",
        "exports",
        output
    )(localRequire, loadedModule, loadedModule.exports);

    return loadedModule.exports;
}

const budget = load("lib/monthly-budgets/budget-engine.ts");
const fixed = load("lib/fixed-expenses/amount-engine.ts");
const forecast = load("lib/cash-flow-forecast/forecast-engine.ts");

let count = 0;

function test(name, fn) {
    fn();
    count++;
    console.log("PASS: " + name);
}

test("Budget normal", () => {
    assert.equal(
        budget.calculateBudgetUsage(10000, 5000).health,
        "normal"
    );
});

test("Budget warning", () => {
    assert.equal(
        budget.calculateBudgetUsage(10000, 8000).health,
        "warning"
    );
});

test("Budget reached", () => {
    assert.equal(
        budget.calculateBudgetUsage(10000, 10000).health,
        "reached"
    );
});

test("Budget exceeded", () => {
    const result = budget.calculateBudgetUsage(10000, 12000);
    assert.equal(result.health, "exceeded");
    assert.equal(result.exceededCents, 2000);
});

test("Reject zero budget", () => {
    assert.throws(() => budget.calculateBudgetUsage(0, 100));
});

test("Reject negative expenses", () => {
    assert.throws(() => budget.calculateBudgetUsage(10000, -1));
});

test("Weekly fixed expense", () => {
    assert.equal(
        fixed.calculateAnnualFixedExpense(10000, "weekly"),
        520000
    );
});

test("Monthly fixed expense", () => {
    assert.equal(
        fixed.calculateAnnualFixedExpense(10000, "monthly"),
        120000
    );
});

test("Quarterly fixed expense", () => {
    assert.equal(
        fixed.calculateAnnualFixedExpense(10000, "quarterly"),
        40000
    );
});

test("Yearly fixed expense", () => {
    assert.equal(
        fixed.calculateAnnualFixedExpense(10000, "yearly"),
        10000
    );
});

test("Reject invalid frequency", () => {
    assert.throws(() =>
        fixed.calculateAnnualFixedExpense(10000, "invalid")
    );
});

for (const period of [7, 30, 90]) {
    test("Forecast " + period + " days", () => {
        const result = forecast.buildCashFlowForecast({
            today: "2026-12-16",
            period,
            openingBalanceCents: 100000,
            events: [],
            scenario: "expected"
        });

        assert.equal(result.days.length, period);
        assert.equal(result.closingBalanceCents, 100000);
        assert.equal(result.firstShortfallDate, null);
    });
}

test("Forecast negative opening balance", () => {
    const result = forecast.buildCashFlowForecast({
        today: "2026-12-16",
        period: 7,
        openingBalanceCents: -100,
        events: [],
        scenario: "conservative"
    });

    assert.equal(result.firstShortfallDate, "2026-12-16");
});

console.log("PASS: " + count + " financial tests");

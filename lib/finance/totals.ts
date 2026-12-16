import {
  toCents,
  addCents,
  subtractCents,
} from "./money";

export type FinancialEntry = {
  type: "income" | "expense";
  amount: number | string;
};

export function calculateFinancialTotals(
  entries: readonly FinancialEntry[]
) {
  let incomeCents = 0;
  let expenseCents = 0;

  for (const entry of entries) {
    const amount = toCents(entry.amount);

    if (amount <= 0) {
      throw new Error("INVALID_ENTRY_AMOUNT");
    }

    if (entry.type === "income") {
      incomeCents = addCents(incomeCents, amount);
    } else if (entry.type === "expense") {
      expenseCents = addCents(expenseCents, amount);
    } else {
      throw new Error("INVALID_ENTRY_TYPE");
    }
  }

  return {
    incomeCents,
    expenseCents,
    netCents: subtractCents(
      incomeCents,
      expenseCents
    ),
    transactionCount: entries.length,
  };
}
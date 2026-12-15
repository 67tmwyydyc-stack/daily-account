import type {
  FixedExpenseRecord,
} from "./normalize";

import type {
  FixedExpenseFrequency,
} from "./types";

function normalizeText(value: string) {
  return value
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function findSimilarFixedExpenses(
  items: FixedExpenseRecord[],
  input: {
    bookId: string;
    title: string;
    category: string;
    amountCents: number;
    frequency: FixedExpenseFrequency;
    excludeId?: string;
  }
) {
  const title = normalizeText(input.title);
  const category = normalizeText(input.category);

  if (!title || !category) return [];

  return items.filter(item =>
    item.bookId === input.bookId &&
    item.id !== input.excludeId &&
    item.configuredActive &&
    normalizeText(item.title) === title &&
    normalizeText(item.category) === category &&
    item.amountCents === input.amountCents &&
    item.frequency === input.frequency
  );
}

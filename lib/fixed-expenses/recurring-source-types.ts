import type {
  FixedExpenseFrequency,
} from "./types";

export type FixedExpenseRecurringSource = {
  ruleId: string;
  bookId: string;
  title: string;
  category: string;
  amountCents: number;
  frequency: FixedExpenseFrequency;
  nextDueDate: string;
};

export type FixedExpenseFrequency =
  | "weekly"
  | "monthly"
  | "quarterly"
  | "yearly";

export interface FixedExpenseItem {
  id: string;
  bookId: string;
  title: string;
  category: string;
  amountCents: number;
  frequency: FixedExpenseFrequency;
  active: boolean;
}

export interface FixedExpenseCategorySummary {
  category: string;
  monthlyCents: number;
  annualCents: number;
  itemCount: number;
}

export interface FixedExpenseSummary {
  bookId: string;
  monthlyCents: number;
  annualCents: number;
  activeCount: number;
  inactiveCount: number;
  categories: FixedExpenseCategorySummary[];
}

export interface FixedExpenseComparison {
  monthlyFixedCents: number;
  monthlyIncomeCents: number;
  estimatedRemainingCents: number;
  fixedExpensePercent: number | null;
  hasShortfall: boolean;
}

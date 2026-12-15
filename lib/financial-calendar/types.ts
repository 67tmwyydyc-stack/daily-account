export type FinancialEventType =
  | "income"
  | "expense";

export type FinancialEventStatus =
  | "pending"
  | "partially_paid"
  | "paid"
  | "cancelled";

export type FinancialCalendarEvent = {
  isProjected?: boolean;
  id: string;
  bookId: string;
  title: string;
  category: string;
  type: FinancialEventType;
  status: FinancialEventStatus;
  dueDate: string;
  amountCents: number;
  paidCents: number;
};

export type FinancialCalendarDay = {
  date: string;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  incomeCents: number;
  expenseCents: number;
  eventCount: number;
};

export type FinancialMonthSummary = {
  incomeCents: number;
  expenseCents: number;
  netCents: number;
  overdueIncomeCents: number;
  overdueExpenseCents: number;
  pendingCount: number;
};

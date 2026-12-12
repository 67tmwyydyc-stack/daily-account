export const BILL_TYPES = [
  "income",
  "expense",
] as const;

export const BILL_STATUSES = [
  "pending",
  "partially_paid",
  "paid",
  "cancelled",
] as const;

export type BillType =
  (typeof BILL_TYPES)[number];

export type BillStatus =
  (typeof BILL_STATUSES)[number];

export interface ScheduledBill {
  id: string;
  book_id: string;
  created_by: string;
  bill_type: BillType;
  title: string;
  category: string;
  amount: number;
  due_date: string;
  notes: string;
  paid_amount: number;
  status: BillStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateScheduledBillInput {
  book_id: string;
  bill_type: BillType;
  title: string;
  category: string;
  amount: number;
  due_date: string;
  notes?: string;
}

export const MAX_BILL_AMOUNT = 999999999.99;

export const MAX_BILL_TITLE_LENGTH = 150;

export const MAX_BILL_CATEGORY_LENGTH = 80;

export const MAX_BILL_NOTES_LENGTH = 2000;

export const UPCOMING_BILL_CARD_LIMIT = 6;

export const BILL_TIME_ZONE = "Asia/Kuala_Lumpur";
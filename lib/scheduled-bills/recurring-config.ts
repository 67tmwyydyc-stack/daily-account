import { WEB_FEATURES } from "@/lib/release/web-features";

import type { BillType } from "./config";

export const BILL_FREQUENCIES = [
  "weekly",
  "monthly",
  "quarterly",
  "yearly",
] as const;

export type BillFrequency =
  typeof BILL_FREQUENCIES[number];

export type BillCreationMode =
  | "once"
  | "template"
  | "recurring";

export type BillTemplate = {
  id: string;
  book_id: string;
  created_by: string;
  bill_type: BillType;
  title: string;
  category: string;
  amount: number;
  notes: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type RecurringBillRule = {
  id: string;
  book_id: string;
  template_id: string;
  created_by: string;
  frequency: BillFrequency;
  start_date: string;
  next_due_date: string;
  end_date: string | null;
  anchor_day: number;
  completed_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export const RECURRING_BILL_ENABLED = WEB_FEATURES.recurringBills;

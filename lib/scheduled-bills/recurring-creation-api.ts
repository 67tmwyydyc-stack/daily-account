import { RECURRING_BILL_ENABLED } from "./recurring-config";
import { createClient } from "@/lib/supabase/client";

import type {
  CreateScheduledBillInput,
} from "./config";

import type {
  BillFrequency,
  RecurringBillRule,
} from "./recurring-config";

export async function createRecurringBillAtomic(
  input: CreateScheduledBillInput,
  frequency: BillFrequency,
  endDate: string | null,
  requestId: string
): Promise<RecurringBillRule> {
  if (!RECURRING_BILL_ENABLED) {
    throw new Error("RECURRING_DISABLED");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "create_recurring_bill_atomic",
    {
      p_book_id: input.book_id,
      p_request_id: requestId,
      p_bill_type: input.bill_type,
      p_title: input.title,
      p_category: input.category,
      p_amount: input.amount,
      p_notes: input.notes ?? "",
      p_frequency: frequency,
      p_start_date: input.due_date,
      p_end_date: endDate,
    }
  );

  if (
    error ||
    !data ||
    data.book_id !== input.book_id ||
    typeof data.id !== "string" ||
    data.frequency !== frequency ||
    data.start_date !== input.due_date
  ) {
    throw new Error("RECURRING_CREATE_FAILED");
  }

  return data as RecurringBillRule;
}

export async function toggleRecurringBill(
  rule: RecurringBillRule
): Promise<RecurringBillRule> {
  if (!RECURRING_BILL_ENABLED) {
    throw new Error("RECURRING_DISABLED");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "set_recurring_bill_active",
    {
      p_book_id: rule.book_id,
      p_rule_id: rule.id,
      p_active: !rule.is_active,
      p_expected_updated_at: rule.updated_at,
    }
  );

  if (
    error ||
    !data ||
    data.id !== rule.id ||
    data.book_id !== rule.book_id ||
    data.is_active !== !rule.is_active
  ) {
    throw new Error("RECURRING_UPDATE_FAILED");
  }

  return data as RecurringBillRule;
}

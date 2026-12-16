import { createClient } from "@/lib/supabase/client";

import type {
  BillFrequency,
  RecurringBillRule,
} from "./recurring-config";

import {
  RECURRING_BILL_ENABLED,
} from "./recurring-config";

export type CreateRecurringRuleInput = {
  bookId: string;
  templateId: string;
  frequency: BillFrequency;
  startDate: string;
  endDate?: string | null;
};

export async function getRecurringRules(
  bookId: string
): Promise<RecurringBillRule[]> {
  const uuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuid.test(bookId)) {
    throw new Error("INVALID_BOOK_ID");
  }

  const supabase = createClient();
  const result: RecurringBillRule[] = [];
  const seen = new Set<string>();
  const pageSize = 100;
  const maxRecords = 1000;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error, count } = await supabase
      .from("scheduled_bill_recurring_rules")
      .select("*", { count: "exact" })
      .eq("book_id", bookId)
      .order("next_due_date")
      .order("id")
      .range(offset, offset + pageSize - 1);

    if (error || count === null) {
      throw new Error("RECURRING_RULES_LOAD_FAILED");
    }

    if (count > maxRecords) {
      throw new Error("RECURRING_RULES_DATA_LIMIT");
    }

    const rows = (data ?? []) as RecurringBillRule[];

    for (const row of rows) {
      if (
        !uuid.test(row.id) ||
        row.book_id !== bookId ||
        seen.has(row.id)
      ) {
        throw new Error("INVALID_RECURRING_RULE");
      }

      seen.add(row.id);
      result.push(row);
    }

    if (result.length > maxRecords) {
      throw new Error("RECURRING_RULES_DATA_LIMIT");
    }

    if (rows.length < pageSize) {
      if (result.length !== count) {
        throw new Error("RECURRING_RULES_CHANGED");
      }

      break;
    }
  }

  return result;
}

export async function createRecurringRule(
  input: CreateRecurringRuleInput
): Promise<RecurringBillRule> {
  if (!RECURRING_BILL_ENABLED) {
    throw new Error("RECURRING_DISABLED");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "create_recurring_bill_rule",
    {
      p_book_id: input.bookId,
      p_template_id: input.templateId,
      p_frequency: input.frequency,
      p_start_date: input.startDate,
      p_end_date: input.endDate ?? null,
    }
  );

  if (error || !data) {
    throw new Error("RECURRING_CREATE_FAILED");
  }

  return data as RecurringBillRule;
}

export async function generateRecurringBills(
  bookId: string,
  ruleId: string
): Promise<number> {
  if (!RECURRING_BILL_ENABLED) {
    throw new Error("RECURRING_DISABLED");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "generate_recurring_bills",
    {
      p_book_id: bookId,
      p_rule_id: ruleId,
    }
  );

  if (error || !Number.isInteger(data)) {
    throw new Error("RECURRING_GENERATE_FAILED");
  }

  return data as number;
}

export async function setRecurringRuleActive(
  rule: RecurringBillRule,
  active: boolean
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
      p_active: active,
      p_expected_updated_at: rule.updated_at,
    }
  );

  if (error || !data) {
    throw new Error("RECURRING_UPDATE_FAILED");
  }

  return data as RecurringBillRule;
}

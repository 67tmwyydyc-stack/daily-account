import { requireBillId } from "./normalize";
import { isValidBillDate } from "./dates";
import { isFinancialTimestamp } from "../finance/timestamp";
import { createClient } from "@/lib/supabase/client";

import type {
  BillFrequency,
  RecurringBillRule,
} from "./recurring-config";

import {
  BILL_FREQUENCIES, RECURRING_BILL_ENABLED,
} from "./recurring-config";

export type CreateRecurringRuleInput = {
  bookId: string;
  templateId: string;
  frequency: BillFrequency;
  startDate: string;
  endDate?: string | null;
};

function validateSchedule(input: CreateRecurringRuleInput) {
  requireBillId(input.bookId);
  requireBillId(input.templateId);
  if (!BILL_FREQUENCIES.includes(input.frequency) || !isValidBillDate(input.startDate) ||
      input.startDate < "1900-01-01" || (input.endDate != null &&
      (!isValidBillDate(input.endDate) || input.endDate < input.startDate))) {
    throw new Error("INVALID_RECURRING_RULE");
  }
}

function checkedRule(row: RecurringBillRule, bookId: string) {
  requireBillId(row.id);
  requireBillId(row.created_by);
  validateSchedule({bookId: row.book_id, templateId: row.template_id,
    frequency: row.frequency, startDate: row.start_date, endDate: row.end_date});
  if (row.book_id !== bookId || !isValidBillDate(row.next_due_date) ||
      row.next_due_date < row.start_date || !Number.isInteger(row.anchor_day) ||
      row.anchor_day < 1 || row.anchor_day > 31 || typeof row.is_active !== "boolean" ||
      !isFinancialTimestamp(row.updated_at) || !isFinancialTimestamp(row.created_at) ||
      (row.completed_at !== null && !isFinancialTimestamp(row.completed_at))) {
    throw new Error("INVALID_RECURRING_RULE");
  }
  return row;
}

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
  let expectedCount: number | undefined;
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

    if (!Number.isSafeInteger(count) || count < 0 || !Array.isArray(data) ||
        data.length > pageSize || (expectedCount !== undefined && count !== expectedCount)) {
      throw new Error("RECURRING_RULES_CHANGED");
    }
    expectedCount = count;
    const rows = data as RecurringBillRule[];

    for (const row of rows) {
      if (
        !uuid.test(row.id) ||
        row.book_id !== bookId ||
        seen.has(row.id)
      ) {
        throw new Error("INVALID_RECURRING_RULE");
      }

      seen.add(row.id);
      result.push(checkedRule(row, bookId));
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

  validateSchedule(input);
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

  const result = checkedRule(data, input.bookId);
  if (result.template_id !== input.templateId || result.frequency !== input.frequency ||
      result.start_date !== input.startDate || result.end_date !== (input.endDate ?? null)) {
    throw new Error("INVALID_RECURRING_RULE");
  }
  return result;
}

export async function generateRecurringBills(
  bookId: string,
  ruleId: string
): Promise<number> {
  if (!RECURRING_BILL_ENABLED) {
    throw new Error("RECURRING_DISABLED");
  }

  requireBillId(bookId);
  requireBillId(ruleId);
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "generate_recurring_bills",
    {
      p_book_id: bookId,
      p_rule_id: ruleId,
    }
  );

  if (error || !Number.isSafeInteger(data) || data < 0) {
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

  checkedRule(rule, rule.book_id);
  if (typeof active !== "boolean") throw new Error("INVALID_RECURRING_RULE");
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

  const result = checkedRule(data, rule.book_id);
  if (result.id !== rule.id || result.template_id !== rule.template_id || result.is_active !== active) {
    throw new Error("INVALID_RECURRING_RULE");
  }
  return result;
}

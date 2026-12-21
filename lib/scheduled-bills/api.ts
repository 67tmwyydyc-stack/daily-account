import { billPage, normalizeBill, requireBillId, validateBillFields } from "./normalize";
import { isValidTransactionAmount } from "../transactions/config";
import { createClient } from "@/lib/supabase/client";

import {
  type ScheduledBill,
  type CreateScheduledBillInput,
  type BillType,
  UPCOMING_BILL_CARD_LIMIT,
} from "./config";

const BILL_COLUMNS =
  "id,book_id,created_by,bill_type,title,category,amount,due_date,notes,paid_amount,status,created_at,updated_at";

const PAGE_SIZE = 50;

export type UpdateScheduledBillInput = {
  title: string;
  category: string;
  amount: number;
  due_date: string;
  notes: string;
};

export async function getScheduledBills(
  bookId: string,
  billType?: BillType,
  page = 0
): Promise<ScheduledBill[]> {
  requireBillId(bookId);
  if (!Number.isSafeInteger(page) || page < 0 || !Number.isSafeInteger(page * PAGE_SIZE + PAGE_SIZE)) {
    throw new Error("INVALID_PAGE");
  }

  const supabase = createClient();

  let query = supabase
    .from("scheduled_bills")
    .select(BILL_COLUMNS)
    .eq("book_id", bookId);

  if (billType) {
    query = query.eq("bill_type", billType);
  }

  const start = page * PAGE_SIZE;

  const { data, error } = await query
    .order("due_date", { ascending: true })
    .order("id", { ascending: true })
    .range(start, start + PAGE_SIZE - 1);

  if (error) {
    throw new Error("BILLS_LOAD_FAILED");
  }

  return billPage(data, PAGE_SIZE, bookId, billType);
}

export async function getUpcomingBills(
  bookId: string
): Promise<ScheduledBill[]> {
  requireBillId(bookId);
  const supabase = createClient();

  const { data, error } = await supabase
    .from("scheduled_bills")
    .select(BILL_COLUMNS)
    .eq("book_id", bookId)
    .in("status", ["pending", "partially_paid"])
    .order("due_date", { ascending: true })
    .order("id", { ascending: true })
    .limit(UPCOMING_BILL_CARD_LIMIT);

  if (error) {
    throw new Error("BILLS_LOAD_FAILED");
  }

  return billPage(data, UPCOMING_BILL_CARD_LIMIT, bookId, undefined, true);
}

export async function createScheduledBill(
  input: CreateScheduledBillInput
): Promise<ScheduledBill> {
  validateBillFields(input);
  if (!isValidTransactionAmount(input.amount)) throw new Error("INVALID_BILL_TOTALS");
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "create_scheduled_bill",
    {
      p_book_id: input.book_id,
      p_bill_type: input.bill_type,
      p_title: input.title,
      p_category: input.category,
      p_amount: input.amount,
      p_due_date: input.due_date,
      p_notes: input.notes ?? "",
    }
  );

  if (error || !data) {
    throw new Error("BILL_CREATE_FAILED");
  }

  return normalizeBill(data, input.book_id, input.bill_type);
}

export async function updateScheduledBill(
  bill: ScheduledBill,
  input: UpdateScheduledBillInput
): Promise<ScheduledBill> {
  normalizeBill(bill, bill.book_id);
  validateBillFields({ ...bill, ...input });
  if (!isValidTransactionAmount(input.amount) || input.amount < bill.paid_amount) {
    throw new Error("INVALID_BILL_TOTALS");
  }
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "update_scheduled_bill",
    {
      p_book_id: bill.book_id,
      p_bill_id: bill.id,
      p_title: input.title,
      p_category: input.category,
      p_amount: input.amount,
      p_due_date: input.due_date,
      p_notes: input.notes,
      p_expected_updated_at: bill.updated_at,
    }
  );

  if (error || !data) {
    throw new Error(
      error?.message === "BILL_CHANGED_OR_UNAVAILABLE"
        ? "BILL_CHANGED_OR_UNAVAILABLE"
        : "BILL_UPDATE_FAILED"
    );
  }

  return normalizeBill(data, bill.book_id, bill.bill_type, bill.id);
}

export async function cancelScheduledBill(
  bill: ScheduledBill
): Promise<ScheduledBill> {
  normalizeBill(bill, bill.book_id);
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "cancel_scheduled_bill",
    {
      p_book_id: bill.book_id,
      p_bill_id: bill.id,
      p_expected_updated_at: bill.updated_at,
    }
  );

  if (error || !data) {
    throw new Error(
      error?.message === "BILL_CHANGED_OR_UNAVAILABLE"
        ? "BILL_CHANGED_OR_UNAVAILABLE"
        : "BILL_CANCEL_FAILED"
    );
  }

  const result = normalizeBill(data, bill.book_id, bill.bill_type, bill.id);
  if (result.status !== "cancelled") throw new Error("INVALID_BILL_STATUS");
  return result;
}

export async function getScheduledBill(
  bookId: string,
  billId: string
): Promise<ScheduledBill> {
  const uuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuid.test(bookId) || !uuid.test(billId)) {
    throw new Error("INVALID_BILL_ID");
  }

  const supabase = createClient();

  const { data, error } = await supabase
    .from("scheduled_bills")
    .select(BILL_COLUMNS)
    .eq("book_id", bookId)
    .eq("id", billId)
    .maybeSingle();

  if (error || !data) {
    throw new Error("BILL_LOAD_FAILED");
  }

  return normalizeBill(data, bookId, undefined, billId);
}
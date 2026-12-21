import { isFinancialTimestamp } from "../finance/timestamp";
import { isValidBillDate } from "./dates";
import { getBillPaymentTotals } from "./payment-totals";
import {
  BILL_STATUSES, BILL_TYPES, MAX_BILL_TITLE_LENGTH, MAX_BILL_CATEGORY_LENGTH,
  MAX_BILL_NOTES_LENGTH, type BillType, type ScheduledBill, type CreateScheduledBillInput,
} from "./config";

export function requireBillId(id: unknown): asserts id is string {
  if (typeof id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error("INVALID_BILL_ID");
  }
}

function validText(value: unknown, max: number) {
  return typeof value === "string" && !value.includes("\0") && Array.from(value).length <= max;
}

export function validateBillFields(input: CreateScheduledBillInput) {
  requireBillId(input.book_id);
  if (!BILL_TYPES.includes(input.bill_type) ||
      !validText(input.title, MAX_BILL_TITLE_LENGTH) || !input.title.trim() ||
      !validText(input.category, MAX_BILL_CATEGORY_LENGTH) ||
      !validText(input.notes === undefined ? "" : input.notes, MAX_BILL_NOTES_LENGTH) ||
      typeof input.due_date !== "string" || !isValidBillDate(input.due_date)) {
    throw new Error("INVALID_BILL_FIELDS");
  }
}

export function normalizeBill(value: unknown, bookId: string, type?: BillType, id?: string) {
  const row = value as ScheduledBill;
  if (!row || row.book_id !== bookId || (type !== undefined && row.bill_type !== type) ||
      (id !== undefined && row.id !== id) || !BILL_STATUSES.includes(row.status) ||
      !isFinancialTimestamp(row.created_at) || !isFinancialTimestamp(row.updated_at)) {
    throw new Error("INVALID_BILL_RESPONSE");
  }
  requireBillId(row.id);
  requireBillId(row.created_by);
  validateBillFields(row);
  const totals = getBillPaymentTotals(row);
  if ((row.status === "pending" && totals.paidCents !== 0) ||
      (row.status === "paid" && totals.remainingCents !== 0) ||
      (row.status === "partially_paid" && (!totals.paidCents || !totals.remainingCents))) {
    throw new Error("INVALID_BILL_STATUS");
  }
  return { ...row, notes: row.notes ?? "", amount: totals.totalAmount, paid_amount: totals.paidAmount };
}

export function billPage(data: unknown, limit: number, bookId: string, type?: BillType, upcoming = false) {
  if (!Array.isArray(data) || data.length > limit) throw new Error("INVALID_BILL_PAGE");
  const ids = new Set<string>();
  return data.map(value => {
    const row = normalizeBill(value, bookId, type);
    if (ids.has(row.id) || (upcoming && !["pending","partially_paid"].includes(row.status))) {
      throw new Error("INVALID_BILL_PAGE");
    }
    ids.add(row.id);
    return row;
  });
}

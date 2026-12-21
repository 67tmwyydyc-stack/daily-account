import { isFinancialTimestamp } from "../finance/timestamp";
import { BILL_PAYMENT_ENABLED } from "./payment-feature";
import { parseBillPaymentCents } from "@/lib/scheduled-bills/payment-validation";
import { createClient } from "@/lib/supabase/client";

import {

  isValidTransactionDate,
  getMalaysiaDate,
} from "@/lib/transactions/config";

export interface ScheduledBillPayment {
  id: string;
  book_id: string;
  bill_id: string;
  transaction_id: string;
  fund_account_id: string;
  amount: number;
  payment_date: string;
  created_at: string;
}

export interface RecordBillPaymentInput {
  bookId: string;
  billId: string;
  fundAccountId: string;
  amount: string;
  paymentDate: string;
  requestId: string;
  expectedUpdatedAt: string;
}

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getBillPayments(
  bookId: string,
  billId: string
): Promise<ScheduledBillPayment[]> {
  if (!UUID.test(bookId) || !UUID.test(billId)) {
    throw new Error("INVALID_BILL_ID");
  }

  const supabase = createClient();

  const result: ScheduledBillPayment[] = [];

  const pageSize = 100;
  const maxRecords = 10000;
  const transactions = new Set<string>();
  const seen = new Set<string>();

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from("scheduled_bill_payments")
      .select(
        "id,book_id,bill_id,transaction_id,fund_account_id,amount,payment_date,created_at"
      )
      .eq("book_id", bookId)
      .eq("bill_id", billId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error("BILL_PAYMENTS_LOAD_FAILED");
    }

    if (!Array.isArray(data) || data.length > pageSize) {
      throw new Error("INVALID_PAYMENT_HISTORY");
    }
    const rows = data as ScheduledBillPayment[];

    for (const row of rows) {
      if (
        !row ||
        typeof row.id !== "string" ||
        typeof row.transaction_id !== "string" ||
        typeof row.fund_account_id !== "string" ||
        !UUID.test(row.id) ||
        !UUID.test(row.transaction_id) ||
        !UUID.test(row.fund_account_id) ||
        row.book_id !== bookId ||
        row.bill_id !== billId ||
        seen.has(row.id.toLowerCase()) ||
        transactions.has(row.transaction_id.toLowerCase()) ||
        !isFinancialTimestamp(row.created_at) ||
        (typeof row.amount !== "string" && typeof row.amount !== "number") ||
        parseBillPaymentCents(String(row.amount)) === null ||
        !isValidTransactionDate(row.payment_date)
      ) {
        throw new Error("INVALID_PAYMENT_HISTORY");
      }

      seen.add(row.id.toLowerCase());
      transactions.add(row.transaction_id.toLowerCase());
      result.push({ ...row, amount: Number(row.amount) });
    }

    if (result.length > maxRecords) {
      throw new Error("BILL_PAYMENT_HISTORY_LIMIT");
    }

    if (rows.length < pageSize) break;
  }

  return result;
}

export async function recordBillPayment(
  input: RecordBillPaymentInput
): Promise<void> {
  if (!BILL_PAYMENT_ENABLED) {
    throw new Error("BILL_PAYMENT_DISABLED");
  }

  if (!isFinancialTimestamp(input.expectedUpdatedAt)) {
    throw new Error("INVALID_PAYMENT_VERSION");
  }

  const ids = [
    input.bookId,
    input.billId,
    input.fundAccountId,
    input.requestId,
  ];

  if (ids.some((id) => typeof id !== "string" || !UUID.test(id))) {
    throw new Error("INVALID_PAYMENT");
  }

  const cents = parseBillPaymentCents(input.amount);

  if (cents === null) {
    throw new Error("INVALID_PAYMENT_AMOUNT");
  }

  if (
    !isValidTransactionDate(input.paymentDate) ||
    input.paymentDate > getMalaysiaDate()
  ) {
    throw new Error("INVALID_PAYMENT_DATE");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "record_scheduled_bill_payment",
    {
      p_book_id: input.bookId,
      p_bill_id: input.billId,
      p_fund_account_id: input.fundAccountId,
      p_amount: cents / 100,
      p_payment_date: input.paymentDate,
      p_request_id: input.requestId,
      p_expected_updated_at: input.expectedUpdatedAt,
    }
  );

  if (
    error ||
    data?.success !== true ||
    typeof data.transaction_id !== "string" ||
    !UUID.test(data.transaction_id) ||
    typeof data.duplicate !== "boolean"
  ) {
    const allowed = [
      "BOOK_ACCESS_DENIED",
      "ACCOUNTING_DATE_SETTLED",
      "PAYMENT_EXCEEDS_REMAINING",
      "FUND_ACCOUNT_NOT_FOUND",
      "BILL_CHANGED_OR_UNAVAILABLE",
      "BILL_NOT_PAYABLE",
      "REQUEST_ID_CONFLICT",
    ];

    throw new Error(
      error && allowed.includes(error.message)
        ? error.message
        : "BILL_PAYMENT_FAILED"
    );
  }
}

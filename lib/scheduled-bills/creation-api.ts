import { normalizeBill, requireBillId, validateBillFields } from "./normalize";
import { isValidTransactionAmount } from "../transactions/config";
﻿import { createClient } from "@/lib/supabase/client";

import type {
  CreateScheduledBillInput,
  ScheduledBill,
} from "./config";

export async function createBillWithOptions(
  input: CreateScheduledBillInput,
  mode: "once" | "template",
  requestId: string
): Promise<ScheduledBill> {
  requireBillId(requestId);
  if (mode !== "once" && mode !== "template") throw new Error("INVALID_BILL_MODE");
  validateBillFields(input);
  if (!isValidTransactionAmount(input.amount)) throw new Error("INVALID_BILL_TOTALS");
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "create_bill_with_options",
    {
      p_book_id: input.book_id,
      p_request_id: requestId,
      p_bill_type: input.bill_type,
      p_title: input.title,
      p_category: input.category,
      p_amount: input.amount,
      p_due_date: input.due_date,
      p_notes: input.notes ?? "",
      p_mode: mode,
    }
  );

  if (error || !data) {
    throw new Error("BILL_CREATE_FAILED");
  }

  return normalizeBill(data, input.book_id, input.bill_type);
}

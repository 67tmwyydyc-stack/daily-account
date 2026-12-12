import { createClient } from "@/lib/supabase/client";

import type {
  CreateScheduledBillInput,
  ScheduledBill,
} from "./config";

export async function createBillWithOptions(
  input: CreateScheduledBillInput,
  mode: "once" | "template",
  requestId: string
): Promise<ScheduledBill> {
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

  return data as ScheduledBill;
}

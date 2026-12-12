import { createClient } from "@/lib/supabase/client";
import type { BillType } from "./config";
import type { BillTemplate } from "./recurring-config";

export type CreateBillTemplateInput = {
  bookId: string;
  billType: BillType;
  title: string;
  category: string;
  amount: number;
  notes?: string;
};

export async function getBillTemplates(
  bookId: string,
  billType: BillType
): Promise<BillTemplate[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("scheduled_bill_templates")
    .select(
      "id,book_id,created_by,bill_type,title,category,amount,notes,is_active,created_at,updated_at"
    )
    .eq("book_id", bookId)
    .eq("bill_type", billType)
    .eq("is_active", true)
    .order("title", { ascending: true })
    .order("id", { ascending: true })
    .limit(200);

  if (error) {
    throw new Error("TEMPLATES_LOAD_FAILED");
  }

  return (data ?? []) as BillTemplate[];
}

export async function createBillTemplate(
  input: CreateBillTemplateInput
): Promise<BillTemplate> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "create_bill_template",
    {
      p_book_id: input.bookId,
      p_bill_type: input.billType,
      p_title: input.title,
      p_category: input.category,
      p_amount: input.amount,
      p_notes: input.notes ?? "",
    }
  );

  if (error || !data) {
    throw new Error("TEMPLATE_CREATE_FAILED");
  }

  return data as BillTemplate;
}

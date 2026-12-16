import { createMutationRoute } from "@/lib/mobile-api/mutation-route";
import { deleteMobileTransaction } from "@/lib/mobile-api/transaction-delete";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const POST = createMutationRoute(
  deleteMobileTransaction
);
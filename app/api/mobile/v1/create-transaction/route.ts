import { createMutationRoute } from "@/lib/mobile-api/mutation-route";
import { createMobileTransaction } from "@/lib/mobile-api/transaction-create";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const POST = createMutationRoute(
  createMobileTransaction
);
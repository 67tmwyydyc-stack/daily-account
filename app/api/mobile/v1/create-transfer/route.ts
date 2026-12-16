import { createMutationRoute } from "@/lib/mobile-api/mutation-route";
import { createMobileTransfer } from "@/lib/mobile-api/fund-transfer-write";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const POST = createMutationRoute(
  createMobileTransfer
);
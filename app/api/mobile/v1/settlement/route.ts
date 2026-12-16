import { createFinanceReadRoute } from "@/lib/mobile-api/finance-read-route";
import { readMobileSettlement } from "@/lib/mobile-api/settlements-read";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const GET = createFinanceReadRoute(
  readMobileSettlement
);
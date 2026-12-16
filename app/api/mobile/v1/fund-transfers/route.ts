import { createFinanceReadRoute } from "@/lib/mobile-api/finance-read-route";
import { readMobileFundTransfers } from "@/lib/mobile-api/fund-transfers-read";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const GET = createFinanceReadRoute(
  readMobileFundTransfers
);
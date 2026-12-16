import { createFinanceReadRoute } from "@/lib/mobile-api/finance-read-route";
import { readMobileFundAccounts } from "@/lib/mobile-api/fund-accounts-read";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const GET = createFinanceReadRoute(
  readMobileFundAccounts
);
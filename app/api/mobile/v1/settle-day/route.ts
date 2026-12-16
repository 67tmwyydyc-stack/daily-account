import { createMutationRoute } from "@/lib/mobile-api/mutation-route";
import { settleMobileDay } from "@/lib/mobile-api/settlement-write";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const POST = createMutationRoute(
  settleMobileDay
);
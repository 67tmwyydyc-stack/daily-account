import "server-only";

import { isMobileMutationEnabled } from "./mutation-config";
import { readMutationBody } from "./mutation-request";
import { requireActiveMobileActor } from "./session-guard";
import { mobileResponse, mobileFailure } from "./response";
import { mobileErrorResponse } from "./errors";

type Handler = (
  request: Request,
  body: Record<string, unknown>
) => Promise<object>;

export function createMutationRoute(
  handler: Handler
) {
  return async function POST(request: Request) {
    if (!isMobileMutationEnabled()) {
      return mobileFailure("NOT_AVAILABLE", 404);
    }

    try {
      await requireActiveMobileActor(request);

      const body = await readMutationBody(request);

      const result = await handler(request, body);

      return mobileResponse({
        success: true,
        ...result,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.message === "INVALID_REQUEST" ||
          error.message === "INVALID_DATE"
        ) {
          return mobileFailure(
            "INVALID_REQUEST", 400
          );
        }

        if (
          error.message === "MUTATION_UNCONFIRMED"
        ) {
          return mobileFailure(
            "MUTATION_UNCONFIRMED", 503
          );
        }
      }

      return mobileErrorResponse(error);
    }
  };
}
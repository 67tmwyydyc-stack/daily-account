import "server-only";

import { isMobileApiEnabled } from "./config";
import { mobileResponse, mobileFailure } from "./response";
import { mobileErrorResponse } from "./errors";
import { isMobileUuid } from "./token";

type Reader = (
  request: Request,
  bookId: string,
  date: string
) => Promise<object>;

export function createFinanceReadRoute(reader: Reader) {
  return async function GET(request: Request) {
    if (!isMobileApiEnabled()) {
      return mobileFailure("NOT_AVAILABLE", 404);
    }

    const params = new URL(request.url).searchParams;

    const ids = params.getAll("bookId");
    const dates = params.getAll("date");

    if (
      params.size !== 2 ||
      ids.length !== 1 ||
      dates.length !== 1 ||
      !isMobileUuid(ids[0])
    ) {
      return mobileFailure("INVALID_REQUEST", 400);
    }

    try {
      const result = await reader(
        request,
        ids[0],
        dates[0]
      );

      return mobileResponse({
        success: true,
        ...result,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "INVALID_DATE"
      ) {
        return mobileFailure("INVALID_REQUEST", 400);
      }

      return mobileErrorResponse(error);
    }
  };
}
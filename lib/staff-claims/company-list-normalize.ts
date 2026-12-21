import { isFinancialTimestamp } from "../finance/timestamp";
import {
  requireClaimObject,
  requireClaimUuid,
  requireClaimText,
} from "./api-validation";

export type ClaimCompanyListItem = {
  id: string;
  name: string;
  currency: "MYR";
  role: "owner" | "approver" | "employee";
  createdAt: string;
};

export function normalizeClaimCompanyList(
  value: unknown
): ClaimCompanyListItem[] {
  const result = requireClaimObject(value, ["items"]);

  if (
    !Array.isArray(result.items) ||
    result.items.length > 1000
  ) {
    throw new Error("INVALID_COMPANY_LIST");
  }

  const seen = new Set<string>();

  return result.items.map(item => {
    const row = requireClaimObject(item, [
      "id",
      "name",
      "currency",
      "role",
      "created_at",
    ]);

    const id = requireClaimUuid(row.id);

    if (seen.has(id)) {
      throw new Error("DUPLICATE_COMPANY");
    }

    seen.add(id);

    if (
      row.currency !== "MYR" ||
      (
        row.role !== "owner" &&
        row.role !== "approver" &&
        row.role !== "employee"
      ) ||
      typeof row.created_at !== "string" ||
      !isFinancialTimestamp(row.created_at)
    ) {
      throw new Error("INVALID_COMPANY_RECORD");
    }

    return {
      id,
      name: requireClaimText(row.name, 100),
      currency: "MYR",
      role: row.role,
      createdAt: row.created_at,
    };
  });
}

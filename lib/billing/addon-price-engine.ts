import {
  BILLING_ADDONS,
  type BillingAddonCode,
} from "./addons";

export function calculateAddonPrice(
  code: BillingAddonCode,
  quantity: number
) {
  if (
    typeof code !== "string" ||
    !Object.prototype.hasOwnProperty.call(
      BILLING_ADDONS, code
    ) ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > 100
  ) {
    throw new Error("INVALID_ADDON_SELECTION");
  }

  const addon = BILLING_ADDONS[code];

  return {
    code,
    quantity,
    monthlyCents:
      addon.monthlyCents * quantity,
    resourceQuantity:
      addon.quantity * quantity,
  };
}

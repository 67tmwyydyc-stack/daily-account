export type BillingProvider =
  | "apple"
  | "google"
  | "web";

export type PurchaseState =
  | "pending"
  | "verified"
  | "rejected"
  | "refunded"
  | "revoked";

export type SubscriptionState =
  | "active"
  | "grace_period"
  | "expired"
  | "cancelled"
  | "revoked";

export interface VerifiedPurchase {
  provider: BillingProvider;
  productId: string;
  externalTransactionId: string;
  periodStart: string;
  periodEnd: string;
  state: PurchaseState;
}

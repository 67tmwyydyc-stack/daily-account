export const BILLING_FEATURES = {
  pricingPage: false,
  checkout: false,
  applePurchases: false,
  googlePurchases: false,
  webPurchases: false,
  addons: false,
  entitlementEnforcement: false,
} as const;

export const BILLING_CURRENCY = "MYR";

export const BILLING_GRACE_DAYS = 7;

export type BillingPlanCode =
  | "free"
  | "plus"
  | "business";

export type BillingCycle =
  | "monthly"
  | "annual";

export const BILLING_PLANS = {
  free: {
    monthlyCents: 0,
    annualCents: 0,
    personalBooks: 1,
    familyBooks: 0,
    commercialBooks: 0,
    membersPerBook: 1,
    storageBytes: 100 * 1024 ** 2,
    claimCompanies: 0,
    claimEmployees: 0,
  },
  plus: {
    monthlyCents: 990,
    annualCents: 9900,
    personalBooks: 1,
    familyBooks: 1,
    commercialBooks: 1,
    membersPerBook: 3,
    storageBytes: 1024 ** 3,
    claimCompanies: 1,
    claimEmployees: 5,
  },
  business: {
    monthlyCents: 2990,
    annualCents: 29900,
    personalBooks: 1,
    familyBooks: 1,
    commercialBooks: 3,
    membersPerBook: 8,
    storageBytes: 5 * 1024 ** 3,
    claimCompanies: 3,
    claimEmployees: 20,
  },
} as const;

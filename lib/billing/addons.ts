export const BILLING_ADDONS = {
  commercialBook: {
    quantity: 1,
    monthlyCents: 990,
    includedMembers: 8,
  },
  bookMember1: {
    quantity: 1,
    monthlyCents: 190,
  },
  bookMember5: {
    quantity: 5,
    monthlyCents: 790,
  },
  bookMember10: {
    quantity: 10,
    monthlyCents: 1490,
  },
  storage5GB: {
    quantity: 5 * 1024 ** 3,
    monthlyCents: 490,
  },
  claimEmployee1: {
    quantity: 1,
    monthlyCents: 90,
  },
  claimEmployee5: {
    quantity: 5,
    monthlyCents: 390,
  },
  claimEmployee10: {
    quantity: 10,
    monthlyCents: 690,
  },
  claimEmployee20: {
    quantity: 20,
    monthlyCents: 1290,
  },
  claimEmployee50: {
    quantity: 50,
    monthlyCents: 2990,
  },
} as const;

export type BillingAddonCode =
  keyof typeof BILLING_ADDONS;

export type ClaimSubscriptionPlan =
  | "free"
  | "plus"
  | "business";

export const CLAIM_PLAN_LIMITS = {
  free: {
    companyLimit: 0,
    employeeLimit: 0,
    employeeSubmission: true,
  },
  plus: {
    companyLimit: 1,
    employeeLimit: 5,
    employeeSubmission: true,
  },
  business: {
    companyLimit: 3,
    employeeLimit: 20,
    employeeSubmission: true,
  },
} as const;

export const CLAIM_SEAT_ADDONS = [
  { seats: 1, monthlyCents: 90 },
  { seats: 5, monthlyCents: 390 },
  { seats: 10, monthlyCents: 690 },
  { seats: 20, monthlyCents: 1290 },
  { seats: 50, monthlyCents: 2990 },
] as const;

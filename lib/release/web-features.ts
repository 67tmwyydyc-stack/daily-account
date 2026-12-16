export const WEB_FEATURES = {
  planning:
    process.env.NEXT_PUBLIC_WEB_PLANNING === "true",

  budgets:
    process.env.NEXT_PUBLIC_WEB_BUDGETS === "true",

  fixedExpenses:
    process.env.NEXT_PUBLIC_WEB_FIXED_EXPENSES === "true",

  recurringBills:
    process.env.NEXT_PUBLIC_WEB_RECURRING_BILLS === "true",

  employeeClaims:
    process.env.NEXT_PUBLIC_WEB_EMPLOYEE_CLAIMS === "true",

  companyClaims:
    process.env.NEXT_PUBLIC_WEB_COMPANY_CLAIMS === "true",
} as const;
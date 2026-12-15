export const MOBILE_NAVIGATION = [
  { id: "dashboard", href: "/dashboard" },
  { id: "books", href: "/account-books" },
  { id: "history", href: "/account-books" },
  { id: "reports", href: "/account-books" },
] as const;

export type MobileNavigationId =
  typeof MOBILE_NAVIGATION[number]["id"];

export const MOBILE_FEATURES = {
  bottomNavigation: true,
  nativePush: false,
  biometricUnlock: false,
  nativePurchases: false,
  offlineMutations: false,
} as const;

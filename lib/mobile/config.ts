export const MOBILE_NAVIGATION = [
  {
    id: "dashboard",
    href: "/dashboard",
  },
  {
    id: "books",
    href: "/account-books",
  },
  {
    id: "history",
    href: "/history",
  },
  {
    id: "reports",
    href: "/reports",
  },
] as const;

export type MobileNavigationId =
  typeof MOBILE_NAVIGATION[number]["id"];

export const MOBILE_FEATURES = {
  bottomNavigation: false,
  nativePush: false,
  biometricUnlock: false,
  nativePurchases: false,
  offlineMutations: false,
} as const;

export const PREVIEW_CONFIG = {
  enabled:
    process.env.NEXT_PUBLIC_FRIEND_PREVIEW === "true",

  advertising: false,
  subscriptionCheckout: false,
  publicLaunch: false,
} as const;
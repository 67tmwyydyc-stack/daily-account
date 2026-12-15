export const PLATFORM_ANALYTICS_POLICY = {
  enabled: false,
  minimumDistinctOwners: 30,
  minimumDistinctBooks: 30,
  minimumPublicationDelayDays: 7,
  allowedPeriods: ["month"],
  allowedGroups: ["commercial"],
  individualRecordsAllowed: false,
  attachmentAccessAllowed: false,
  exactRevenueAllowed: false,
  customFiltersAllowed: false,
} as const;

# STEP 17E - Financial Planning Release Checklist

Production activation: BLOCKED.

## Access control

- [ ] Verify owner access.
- [ ] Verify manager access.
- [ ] Reject staff access.
- [ ] Reject unrelated account access.
- [ ] Reject revoked members.
- [ ] Verify expired authentication sessions.
- [ ] Verify locked business book PIN protection.
- [ ] Verify direct URL access.
- [ ] Verify browser account switching.
- [ ] Verify logout and offline behavior.
- [ ] Verify database RPC grants and RLS.
- [ ] Verify stale data is hidden after access revocation.

## Financial accuracy

- [ ] Verify integer-cent calculations.
- [ ] Verify partial payments and receipts.
- [ ] Exclude paid and cancelled bills.
- [ ] Verify overdue totals across calendar months.
- [ ] Verify Malaysia midnight date changes.
- [ ] Verify leap years and month boundaries.
- [ ] Verify 7, 30 and 90 day forecasts.
- [ ] Verify expected and conservative scenarios.
- [ ] Verify daily closing balance shortfalls.
- [ ] Verify recurring bill forecast completeness.
- [ ] Prevent duplicate recurring occurrences.
- [ ] Verify data limit errors.
- [ ] Verify large amount overflow handling.

## Interface

- [ ] Verify Chinese, English and Malay.
- [ ] Verify mobile and desktop layouts.
- [ ] Verify navigation and feature flags.
- [ ] Verify production Next.js build.
- [ ] Verify loading and error states.
- [ ] Verify accessible chart descriptions.

## Current limitations

Opening balances are manually entered.
Forecasts are not live bank balances.
Forecasts calculate daily closing balances.
Unmaterialized recurring bills are not included.
Access polling is not instantaneous revocation.
Financial planning is scoped to one account book.

No financial planning action may create an actual
transaction or change a settlement automatically.

Keep feature flags disabled until release approval.

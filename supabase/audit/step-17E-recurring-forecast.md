# STEP 17E - Recurring Forecast Integration

## Forecast rules

- Include outstanding materialized bills.
- Include projected active recurring occurrences.
- Use the database recurring date calculation.
- Respect recurrence end dates and anchor days.
- Exclude paused and completed rules.
- Exclude inactive templates.
- Exclude rules with revoked creator access.
- Deduplicate by rule ID and occurrence date.
- Exclude paid and cancelled materialized bills.
- Include only remaining amounts for partial payments.
- Keep projected IDs separate from actual bill UUIDs.
- Read actual and projected events in one stable RPC.
- Never create actual transactions from projections.
- Reject excessive event counts rather than truncate.

## Release blockers

- Verify SECURITY DEFINER authorization boundaries.
- Verify cross-book access and expired PIN sessions.
- Verify concurrent recurring bill generation.
- Verify cancelled and rescheduled occurrences.
- Verify month-end and leap-year recurrence.
- Verify projected events cannot open payment actions.
- Add visible projected-event labels in all languages.
- Update forecast UI notices about recurring inclusion.
- Distinguish projected overdue items from actual debts.
- Review projection query performance and resource limits.
- Verify opening balance instructions.
- Complete production build and end-to-end testing.

All financial planning feature flags remain disabled.
Recurring bill generation remains disabled.

Forecasts are estimates, not live bank balances.

# STEP 17F - Monthly Budget Release Checklist

Status: BLOCKED FOR PRODUCTION

- Verify budget table RLS and grants.
- Verify owner and manager access.
- Deny staff and unrelated users.
- Verify revoked membership and expired PIN sessions.
- Verify concurrent budget changes.
- Verify duplicate category handling.
- Verify exact category matching.
- Add budget removal and audit history.
- Add bounded snapshot response and resource limits.
- Add consistent month validation.
- Verify monthly expense totals.
- Exclude deleted transactions.
- Exclude internal fund transfers.
- Exclude unpaid scheduled bills.
- Count actual reimbursements only once.
- Do not add total and category budgets together.
- Verify settled accounting dates.
- Add three-language interface.
- Complete production build and security tests.
- Export database definitions into version control.
- Keep all feature flags disabled.

Budget warnings do not block actual expense recording.

# Fixed Expense Database Integration

Status: DEVELOPMENT ONLY

Implemented:
- Manual fixed expense records.
- Recurring rule source relationships.
- Unique recurring source per book.
- Composite tenant foreign keys.
- Private audit history.
- Optimistic concurrency.
- Owner and manager authorization.
- Book PIN and session checks.
- Historical income aggregation.
- Snapshot and mutation API foundations.

Release blockers:
- All feature flags remain disabled.
- All new RPC execution grants remain revoked.
- Fixed expense table SELECT grant remains revoked.
- Verify actual database permissions.
- Save SQL definitions in version-controlled migrations.
- Verify recurring source visibility and inactive states.
- Prevent duplicate manual and linked expense counting.
- Review future-start and finite-duration recurring estimates.
- Verify archived book access.
- Verify concurrent membership and PIN revocation.
- Verify request replay and uncertain mutation recovery.
- Verify income history completeness.
- Verify historical month boundaries.
- Review audit retention and account deletion.
- Complete production build and security acceptance.

Fixed expense estimates never post ledger transactions.

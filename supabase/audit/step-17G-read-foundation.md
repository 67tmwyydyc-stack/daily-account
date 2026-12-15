# Staff Claim Read and State Foundation

Version: v0.16.6
Status: DEVELOPMENT ONLY

Previous database audit:
- 177 total audit records.
- 13 claim tables with RLS enabled.
- 98 constraints.
- 43 audited functions.
- 12 policies.
- 8 claim table triggers.
- 3 private storage buckets.

New foundation:
- Enforced approval state transitions.
- Preserved first submission timestamp.
- Added submission consistency constraint.
- Added employee claim listing.
- Added company claim listing.
- Added company membership listing.
- Added invitation revocation.
- Added invitation metadata listing.
- Added query indexes.
- Added server-only invitation token generation.

Remaining blockers:
- All new RPCs remain inaccessible to clients.
- Server API authorization architecture.
- Receipt reservation and finalization.
- Storage quotas and malware controls.
- Invitation URL leakage prevention.
- Pagination and large dataset testing.
- Historical employee access integration.
- Verify triggers on external ledger tables.
- Atomic linked payable payment integration.
- Subscription enforcement.
- Full authorization and concurrency testing.
- Database migration reproducibility.

Do not enable claim feature flags.
Do not expose service role credentials.

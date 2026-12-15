# Claim Portal Integration Audit

Version: v0.16.5
Status: DEVELOPMENT ONLY

Changes:
- Corrected receipt bucket to staff-claim-attachments.
- Corrected receipt path to company/claim/attachment.
- Added server-side receipt signature validation.
- Integrated existing language preference system.
- Integrated portal session guard.
- Integrated disabled dashboard entries.
- Deny reviewer access without submission evidence.

Outstanding:
- Database audit export was truncated to 100 rows.
- Verify all claim RPC definitions and execution grants.
- Verify restrictive storage policies.
- Verify attachment path constraints.
- Verify claim state transitions and submitted_at rules.
- Integrate submitted_at into actual read contracts.
- Implement company and employee read endpoints.
- Implement attachment reservation and finalization.
- Enforce server-side storage quotas.
- Validate current membership on every request.
- Complete malware and content safety controls.
- Complete signed URL and revocation strategy.
- Complete integration and concurrency testing.

Existing bucket limit: 10 MiB.
Application receipt limit: 5 MiB.

The lower application limit is intentional pending
storage quota and mobile upload testing.

All claim feature flags must remain disabled.
No production release authorized.

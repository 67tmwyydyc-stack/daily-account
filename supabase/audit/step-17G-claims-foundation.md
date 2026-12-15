# Staff Claims Security Foundation

Status: DEVELOPMENT ONLY

Architecture:
- Independent claim company workspace.
- Company owner independent of ledger membership.
- Employee and approver memberships.
- Private employee drafts.
- Cross-company composite foreign keys.
- Separate approval and payment states.
- Integer-cent financial amounts.
- Private attachment bucket.
- No direct client database mutation grants.

Implemented foundation:
- Company and membership tables.
- Invitation metadata.
- Claim records.
- Claim events.
- Payment and reversal records.
- Attachment metadata.
- RLS read policies.
- Role and claim access helpers.
- Immutable identity and history triggers.
- Client validation and monthly summaries.

Release blockers:
- Subscription entitlement and seat enforcement.
- Company creation and invitation RPCs.
- Invitation rate limiting and replay protection.
- Session validity and revoked membership tests.
- Former employee historical access policy.
- Draft and submission mutation RPCs.
- Atomic review and audit event creation.
- Atomic payment and reversal reconciliation.
- Durable idempotency requests.
- Company-to-ledger authorization.
- Attachment validation and storage access.
- Attachment quotas and cleanup.
- Notification privacy.
- Account deletion and retention.
- Complete database migrations.
- Full build and security testing.

All staff claim feature flags remain disabled.
No production access has been granted.

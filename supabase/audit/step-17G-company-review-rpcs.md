# Staff Claims Company and Review RPCs

Status: DEVELOPMENT ONLY

Implemented:
- Auth session verification.
- Company role validation.
- Company-level mutation lock.
- Subscription entitlement foundation.
- Company creation.
- Shared employee seat counting.
- Invitation creation and acceptance.
- Invitation attempt limiting.
- Member revocation.
- Claim draft creation and editing.
- Claim submission and withdrawal.
- Information requests.
- Full and partial approval.
- Atomic batch review.
- Approval event recording.
- Client review request validation.

Release blockers:
- No production RPC execution grants.
- Subscription billing integration.
- Entitlement expiry and downgrade rules.
- Invitation token generation and server-only hashing.
- Invitation revocation and cleanup.
- Global abuse protection.
- Company and member audit history.
- Archived company historical access.
- Former employee historical access.
- Prevent private withdrawn draft exposure.
- Durable request replay handling.
- Attachment upload and download security.
- Payment reconciliation and reversal.
- Ledger integration and tenant authorization.
- Notification delivery.
- Complete database migrations.
- End-to-end authorization and concurrency tests.

All staff claim feature flags remain disabled.

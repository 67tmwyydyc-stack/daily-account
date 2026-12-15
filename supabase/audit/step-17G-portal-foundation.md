# Staff Claim Portal Foundation

Status: DEVELOPMENT ONLY

Implemented:
- Independent employee and company portal routes.
- Authentication checks.
- Disabled feature gates.
- Three-language portal translations.
- Claim month validation.
- Scoped claim record normalization.
- Approval and payment amount consistency checks.
- Claim cards and monthly summary components.
- Dashboard entry component.
- Receipt metadata validation.
- Tenant-scoped receipt path construction.

Release blockers:
- Dashboard component integration.
- Actual language preference integration.
- Company membership and entitlement checks.
- Employee-only and company-only read APIs.
- Verify database response contracts.
- Session and membership revocation handling.
- Claim submission and approval interfaces.
- Private receipt bucket and storage policies.
- Server-side receipt content validation.
- Upload authorization and storage quotas.
- Signed URL access and expiration.
- Orphan receipt reconciliation.
- Payment and ledger integration.
- Linked payable creation and reversal.
- Notification integration.
- Account deletion and retention policy.
- Complete migrations and recovery tests.
- Full security and integration testing.

Receipt metadata checks are not content validation.
Storage paths are not authorization.
Portal authentication is not company authorization.

All claim feature flags remain disabled.
No production release authorized.

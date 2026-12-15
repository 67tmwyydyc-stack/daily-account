# Staff Claims Payment Foundation

Status: DEVELOPMENT ONLY

Implemented:
- Private withdrawn draft access correction.
- Former employee submitted claim read foundation.
- Owner-only payment authorization.
- Integer-cent payment validation.
- Atomic independent claim payment recording.
- Partial payment and full settlement.
- Payment request idempotency.
- Payment history reconciliation.
- Independent payment reversal.
- Company ledger mapping foundation.
- Unique payment-to-transaction mapping.
- Future payable mapping foundation.
- Linked claim payment lock.
- Linked ledger transaction mutation lock.
- Payment translations and progress component.

Release blockers:
- All new RPC execution permissions remain revoked.
- Payment and reversal UI integration.
- Durable client request recovery.
- Replayed reversed payment response handling.
- Company ledger ownership verification.
- Book type verification.
- Composite transaction-to-book integrity.
- Composite scheduled-bill-to-book integrity.
- Atomic claim-to-ledger posting.
- Atomic linked payable payment reconciliation.
- Linked scheduled bill mutation protection.
- Consistent company and book lock ordering.
- Linked payment reversal.
- Settlement date protection.
- Attachment access and quotas.
- Former employee history UI and privacy tests.
- Complete SQL migration files.
- Database integration and concurrency tests.

No production release authorized.

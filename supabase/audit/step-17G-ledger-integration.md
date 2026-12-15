# Staff Claim Ledger Integration

Status: DEVELOPMENT ONLY

Implemented:
- Composite book-to-transaction foreign key.
- Composite book-to-scheduled-bill foreign key.
- Company owner and ledger owner verification.
- Restaurant and business ledger restriction.
- Existing book PIN permission verification.
- Company-to-book lock ordering.
- Unique active ledger binding.
- Immutable ledger link identity.
- Linked scheduled bill temporary mutation lock.
- Immutable payable mapping history.
- Independent payment posting eligibility.
- Settlement and fund account validation.
- Atomic payment-to-expense posting.
- Duplicate payment posting protection.
- Posting balance calculation.
- Three-language ledger interface foundation.

Release blockers:
- All new RPC execution permissions remain revoked.
- Atomic linked payable creation and payment.
- Linked payment and transaction reversal.
- Ledger unlinking and ownership transfer handling.
- Review all existing lock acquisition paths.
- Verify posting amount and transaction integrity.
- Review category validation and localization.
- Review posting balance access and PIN boundaries.
- Prevent duplicate manual reimbursement entries.
- Durable request recovery.
- Grouped claim expense display.
- Staff claim attachments and notification integration.
- Subscription entitlement enforcement.
- Full SQL migration files and backup recovery.
- Integration, permission and concurrency tests.

No production release authorized.

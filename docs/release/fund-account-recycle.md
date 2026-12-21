# Fund Account Recycle Bin V2

FREE: 7 days.
PLUS and BUSINESS: 30 days.

Retention is assigned by the server at deletion.
Subscription expiry must not shorten existing retention.

No manual permanent deletion.

Before permanent deletion, check:
- All transactions, including soft-deleted transactions.
- All transfers, including soft-deleted transfers.
- Scheduled bill payments.
- Historical settlement snapshots.
- Historical transaction and account audit records.
- All current foreign key dependencies.
- Other historical references without foreign keys.

If historical usage exists or cannot be excluded,
retain the account as archived.

Cleanup must serialize with book mutations.
Cleanup must never use cascading financial deletion.
Cleanup must be server-only and bounded.
Cleanup remains disabled until verified.

Beta retention: 7 days.
Paid entitlement integration: deferred.

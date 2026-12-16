# Mobile financial mutations

Status: disabled, not production approved.

Implemented:
- Daily settlement RPC adapter.
- Fund transfer RPC adapter.
- Transaction soft-delete RPC adapter.
- Bounded JSON body.
- Verified actor and book permissions.

Release blockers:
- Verify RPC return values and database authorization.
- Verify settlement concurrency protection.
- Verify transfer idempotency.
- Verify transaction deletion restrictions.
- Test revoked sessions and cross-book requests.
- Test locked PIN and archived books.
- No automatic retries after uncertain mutations.
- Do not enable MOBILE_MUTATIONS_ENABLED yet.
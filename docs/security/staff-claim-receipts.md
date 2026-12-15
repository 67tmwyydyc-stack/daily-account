# Staff Claim Receipt Security

Version: v0.16.12

## Implemented foundations

- Private receipt bucket.
- Receipt metadata reservation.
- Company and claim scope validation.
- Owner-only receipt editing by the submitting employee.
- Draft and information-required editing states.
- Pending upload cancellation.
- Active receipt logical removal.
- Receipt removal audit event.
- Provisional company storage accounting.
- Per-claim attachment count limit.
- Per-company uploader reservation rate limit.
- Receipt metadata normalization.
- Three-language receipt UI.

## Provisional limits

- 5 MiB per new receipt.
- 10 pending or active receipts per claim.
- 30 reservations per uploader per company per hour.
- 100 MiB reserved capacity per company.

These are development limits, not final subscription entitlements.

## Mandatory before activation

- Verify actual uploaded object content on the server.
- Implement trusted receipt finalization.
- Verify storage object ownership and metadata.
- Prevent upload and cleanup races.
- Implement safe cleanup and quota reconciliation.
- Prevent stale pending reservations.
- Implement authorized private download.
- Recheck permissions before serving receipt content.
- Test revoked memberships and cross-company isolation.
- Test concurrent submissions and receipt mutations.
- Replace provisional quotas with subscription entitlements.
- Preserve reproducible database migrations.

## Activation status

All new receipt functions remain inaccessible to
anon, authenticated and service_role.

Upload, download and cleanup remain disabled.

Metadata validation alone does not establish file safety.

No production activation is authorized by this document.

# STEP 17D - Notification Release Checklist

Status: Development foundation completed.
Production activation: BLOCKED.

## Required before activation

- [ ] Verify complete notification database schema.
- [ ] Create restorable database migration backup.
- [ ] Verify RLS, grants and security definer functions.
- [ ] Test cross-account notification isolation.
- [ ] Test owner, manager, staff and revoked members.
- [ ] Verify book PIN protection.
- [ ] Verify device subscription ownership.
- [ ] Implement secure device activation challenge.
- [ ] Prevent stale activation after device revocation.
- [ ] Implement safe device re-registration.
- [ ] Serialize settings and device state changes.
- [ ] Resolve push settings synchronization.
- [ ] Verify expired session cleanup.
- [ ] Verify logout cleanup timeout and errors.
- [ ] Verify registration rate limits.
- [ ] Verify endpoint validation and redirect protection.
- [ ] Configure trusted production APP_ORIGIN.
- [ ] Configure valid VAPID contact subject.
- [ ] Configure authenticated background scheduler.
- [ ] Verify delivery claim expiry and recovery.
- [ ] Verify delivery worker runtime limits.
- [ ] Verify duplicate delivery handling.
- [ ] Verify cancellation and retry behavior.
- [ ] Verify service worker and PWA installation.
- [ ] Test Android and iOS lock screen notifications.
- [ ] Test notification permission denial.
- [ ] Verify notification privacy on locked screens.
- [ ] Review subscription entitlement integration.
- [ ] Verify emergency shutdown switches.

## Privacy

Push payloads must not contain financial amounts,
transaction descriptions, book names or user identities.

## Delivery limitations

Web Push is best effort.
Provider acceptance does not guarantee device display.
Exactly-once delivery is not guaranteed.

Do not enable production notification flags
until all release blockers are resolved.

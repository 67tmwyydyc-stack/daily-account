# STEP 17D - Notification Security Review

Target version: v0.13.5

## Implemented foundations

- Notification history and personal settings
- Dashboard notification bell
- Bill and settlement reminder generation
- Disabled notification generation cron
- PWA manifest and application icons
- Service worker without financial data caching
- VAPID key generation
- Push endpoint allowlist
- Device identity and session binding
- Delivery queue and claim tokens
- Delivery result and retry foundation
- Logout cleanup helper

## Required before activation

- Complete authenticated device registration API
- Explicit device activation and user consent
- Safe device removal and rebinding
- Complete logout integration
- Validate all session and membership checks
- Implement standards-compliant Web Push sender
- Prevent outbound redirects and SSRF
- Validate subscription elliptic curve public keys
- Revalidate permissions immediately before sending
- Handle expired subscriptions
- Recover abandoned delivery claims
- Add rate limits and retention cleanup
- Verify concurrent device disable operations
- Review notification generation performance
- Restoreable database schema backup
- Android and iOS HTTPS compatibility testing
- Full end-to-end security testing

## Activation status

Notification center: disabled
Bill reminders: disabled
Settlement reminders: disabled
Web Push: disabled
Device management: disabled
Generation jobs: disabled
Delivery jobs: disabled

No production notification delivery is authorized.

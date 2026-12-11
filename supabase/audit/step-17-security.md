# STEP 17 - Business Book Security

Version: v0.10.0 WIP

Implemented:
- Business book types and custom logos
- PIN hashing and session management
- PIN input, unlock and owner settings UI
- PIN rate limits and process concurrency limits
- Restrictive financial and attachment RLS policies
- Additional RPC permission checks
- Account password reauthentication foundation

Pending before PIN activation:
- Service role attachment and logo permission enforcement
- Server-side page authorization
- MFA-aware owner reauthentication
- Concurrent lock/unlock race protection
- Setup/reset API activation
- Complete RPC and RLS audit
- Database migration backup
- End-to-end security testing

PIN setup must remain disabled until these items are resolved.
Database changes are not fully represented by local migrations.
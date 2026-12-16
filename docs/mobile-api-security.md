# Native Mobile API v1

The native application uses a separate API namespace.

## Current endpoint

GET /api/mobile/v1/session

Disabled by default through MOBILE_API_ENABLED.

The endpoint validates the supplied access token
with Supabase Auth and verifies signed claims.

It does not independently establish that the
database auth.sessions record remains active.

It must not be treated as sufficient authorization
for protected financial operations.

## Financial endpoints

Before implementation, require:

- Active database session verification
- Account book membership
- Book PIN gate
- Role-specific access
- Settlement and transaction restrictions
- Attachment privacy
- Existing database authorization rules

Never accept a user ID or session ID from the
request body as proof of identity.

Never use the admin client as a substitute for
authorization.

Browser cookie authentication remains unchanged.

No database grants or policies are modified.

## Deployment

HTTPS is required.

Do not log authorization headers, tokens,
passwords or financial request bodies.

The mobile API remains disabled pending tests.
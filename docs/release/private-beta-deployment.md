# Private Web Beta

- Set DA_PRIVATE_BETA=true in production.
- Disable public signups in Supabase Authentication.
- Disable unused OAuth providers during private Beta.
- Invite approved testers through Supabase Auth.
- Keep email verification enabled.
- Confirm existing users are authorized testers.
- Use HTTPS in production.
- Keep billing and advertising disabled.
- Do not enable unverified financial feature flags.
- Verify database backup and recovery before real data.
- Verify transaction RPC permissions and idempotency.
- Registration page redirect is not an authorization boundary.
- Public release requires a separate acceptance decision.

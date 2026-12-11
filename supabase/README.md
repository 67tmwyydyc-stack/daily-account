# Daily Account - Database

## Migration status

The migrations directory is currently incomplete.

Additional database changes were applied manually
through the Supabase SQL Editor.

Do not use these migrations alone to recreate
the production database.

## Pending before production

- Complete schema-only database backup
- Archive database functions and triggers
- Archive RLS policies and grants
- Verify storage permissions
- Verify invitation rate limits
- Verify owner, manager and staff isolation
- Test database restoration

Never commit database passwords, service role keys,
customer records or attachment files.

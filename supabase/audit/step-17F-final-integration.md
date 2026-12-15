# Fixed Expense Final Integration

Status: DEVELOPMENT ONLY

Database changes:
- Protected fixed expense snapshot execution.
- Recurring expense source query.
- Same-request creation replay handling.
- Cross-book recurring source validation.
- All fixed expense RPC grants remain disabled.

Frontend:
- Recurring source types and validation.
- Recurring source picker component.

Remaining:
- Connect recurring source API and picker.
- Durable creation request recovery.
- Verify security definer ownership.
- Verify all RLS and function privileges.
- Store complete database migrations.
- End-to-end permission and concurrency tests.

Staff claims foundation:
- Independent feature flags.
- Claim company and employee types.
- Approval and payment status separation.
- Integer-cent amount calculations.
- Preliminary client permission rules.
- Chinese, English and Malay translations.

Staff claims database and storage are not yet implemented.
No new production feature has been enabled.

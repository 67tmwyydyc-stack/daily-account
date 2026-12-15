# STEP 17F.5 - Fixed Expense Analysis

Status: DEVELOPMENT ONLY

Implemented:
- Fixed expense data types.
- Weekly, monthly, quarterly and annual estimates.
- Integer-cent calculations.
- Category breakdown.
- Income comparison.
- Mobile overview component.
- Chinese, English and Malay translations.

Accounting rules:
- Fixed expense estimates are not ledger transactions.
- Never automatically create an actual expense from an estimate.
- Never count a recurring template and its linked fixed expense twice.
- Only user-confirmed fixed expenses are included.
- Suggestions must not automatically become confirmed items.
- Actual payments remain in the actual ledger.
- Unpaid obligations remain future payables.
- Claims approval does not equal payment.
- Fund transfers are not expenses.
- Annual estimates use 52 weeks.
- Exact dated obligations use the financial calendar.
- Monthly category rounding can differ slightly from the total.

Release blockers:
- Verify existing recurring bill schema.
- Design confirmed fixed expense persistence.
- Enforce unique recurring source relationships.
- Implement tenant isolation and RLS.
- Implement owner and manager authorization.
- Enforce existing book PIN and session gates.
- Implement secure create, edit and deactivate operations.
- Add mutation audit history.
- Implement bounded historical income queries.
- Implement secure snapshot API.
- Localize standard expense categories.
- Connect authenticated account book routes.
- Implement historical comparison and suggestions.
- Verify no duplicate financial posting.
- Complete migration version control.
- Complete security and production build acceptance.

All fixed expense feature flags remain false.
No database access is added in this step.
No public route is enabled.

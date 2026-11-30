
# Daily Account - Changelog

All notable changes to this project will be documented here.

---

## [0.3.0] - 2026-12-01

Title: Authentication Foundation and Protected Dashboard

Status: Prepared for development release

This release introduces real database connectivity,
real user authentication, user profiles, basic session
management, and a protected dashboard foundation.

This is a development milestone and not a production release.

### Added

#### Supabase Database Connectivity

- Verified Supabase Auth connectivity.
- Verified PostgreSQL database connectivity.
- Created temporary database connection test table.
- Verified database read operations.
- Verified database write operations.
- Created temporary development API test route.
- Verified communication between Next.js and Supabase.
- Removed temporary database connection test table.
- Removed temporary development API test route.

#### User Profiles

- Created public.profiles database table.
- Linked profile IDs to Supabase authenticated users.
- Added full name field.
- Added avatar URL field.
- Added preferred language field.
- Added preferred currency field.
- Added account creation timestamp.
- Added profile update timestamp.
- Configured default language as English.
- Configured default currency as MYR.
- Created automatic profile creation function.
- Created automatic profile creation trigger.
- Created automatic timestamp update function.
- Created automatic timestamp update trigger.
- Configured registration language synchronization.
- Verified profile creation for development test accounts.

#### Database Permissions

- Enabled Row Level Security on public.profiles.
- Restricted anonymous profile access.
- Configured explicit authenticated database grants.
- Configured own-profile SELECT policy.
- Configured own-profile UPDATE policy.
- Restricted updates to approved profile columns.
- Prevented ordinary users from changing profile IDs.
- Prevented ordinary users from changing creation timestamps.
- Restricted unauthorized profile creation.
- Restricted unauthorized profile deletion.
- Restricted direct access to internal trigger functions.
- Configured secure database function search paths.
- Verified cross-account profile read isolation.
- Verified cross-account profile update isolation.
- Verified anonymous database privilege restrictions.

#### Real Account Registration

- Connected registration page to Supabase Auth.
- Implemented real email and password registration.
- Implemented automatic user profile creation.
- Added full name registration metadata.
- Added preferred language registration metadata.
- Added registration loading state.
- Added registration submission protection.
- Prevented repeated registration form submission.
- Added multilingual registration success messages.
- Added multilingual registration error messages.
- Added registration rate limit error handling.
- Added weak password error handling.
- Added invalid email error handling.
- Added registration disabled error handling.
- Added generic responses for existing accounts where applicable.
- Cleared password fields after successful registration.
- Created two development test accounts.
- Verified real account creation in Supabase.

#### Email Verification

- Enabled Supabase email confirmation.
- Enabled new user registration.
- Configured localhost authentication Site URL.
- Configured localhost callback redirect URL.
- Created authentication callback route.
- Implemented authorization code exchange.
- Added email verification success message.
- Added email verification failure message.
- Added English verification messages.
- Added Simplified Chinese verification messages.
- Added Bahasa Melayu verification messages.
- Verified real verification email delivery.
- Verified first test account email confirmation.
- Verified second test account email confirmation.
- Verified missing callback code error handling.

#### Real Account Login

- Connected login page to Supabase Auth.
- Implemented real email and password authentication.
- Implemented signInWithPassword.
- Added login loading state.
- Added login submission protection.
- Prevented repeated login form submission.
- Added invalid credentials error handling.
- Added unconfirmed email error handling.
- Added rate limit error handling.
- Added generic login failure handling.
- Added multilingual login success messages.
- Added multilingual login error messages.
- Cleared password after successful login.
- Verified successful account authentication.
- Verified incorrect password rejection.
- Verified nonexistent account rejection.
- Verified Supabase last sign-in information.

#### Session Management

- Implemented basic authentication session management.
- Used server-side Supabase authentication client.
- Used Supabase session proxy.
- Implemented server-side user identity verification.
- Verified session persistence after browser restart.
- Verified separate browser sessions.
- Verified independent authenticated test accounts.
- Verified protected dashboard access.
- Verified unauthenticated dashboard rejection.

#### Protected Dashboard

- Created protected dashboard route.
- Created server-rendered dashboard foundation.
- Added authenticated user information.
- Added full name display.
- Added email address display.
- Added preferred language display.
- Added preferred currency display.
- Added authentication status indicator.
- Added secure login confirmation message.
- Added profile retrieval error handling.
- Added dashboard loading interface.
- Added dashboard development status message.
- Redirected unauthenticated dashboard visitors to login.
- Verified dashboard data isolation between two accounts.

#### New Application Files

- app/auth/callback/route.ts
- app/dashboard/page.tsx

#### Database Objects

Application Table:

- public.profiles

Database Functions:

- public.handle_new_user()
- public.update_profile_timestamp()

Database Triggers:

- on_auth_user_created
- on_profile_updated

Database Policies:

- Users can view own profile
- Users can update own profile

### Changed

- Replaced simulated registration with real registration.
- Replaced simulated login with real authentication.
- Updated registration form submission behavior.
- Updated login form submission behavior.
- Updated authentication error handling.
- Updated authentication success messages.
- Updated registration password clearing behavior.
- Updated login password clearing behavior.
- Updated account verification handling.
- Updated server-side authentication integration.
- Disabled nonfunctional Remember Me control pending implementation.
- Updated PROJECT_PLAN.md with newly approved requirements.
- Updated PROGRESS.md with current development records.
- Updated CHANGELOG.md with authentication development history.
- Prepared project version 0.3.0.

### Fixed

- Authentication callback route missing from application structure.
- Authentication callback route missing from production build.
- Missing callback code handling.
- Verification status message language consistency.
- Repeated registration submission risk.
- Repeated login submission risk.
- Temporary development refresh instability.
- Unauthorized cross-account profile visibility.
- Unauthorized cross-account profile modification.

The exact cause of the temporary refresh instability
was not independently confirmed.

Development server restart resolved the observed issue.

### Removed

- Temporary public.connection_test database table.
- Temporary /api/test-supabase development route.
- Simulated registration success behavior.
- Simulated login success behavior.

### Security Improvements

- Real authentication through Supabase Auth.
- Server-side authenticated user verification.
- Protected dashboard access.
- Profiles Row Level Security.
- Explicit authenticated database permissions.
- Restricted anonymous database permissions.
- Restricted profile column updates.
- Restricted internal database function execution.
- Secure database function search paths.
- Cross-account profile read isolation.
- Cross-account profile update isolation.
- Registration submission protection.
- Login submission protection.
- Authentication rate limit error handling.
- Generic authentication error responses where appropriate.
- No database passwords included in application source code.
- No service role credentials required by browser code.

Security improvements currently apply to the implemented
authentication and profiles foundation.

Future accounting tables, receipt storage, subscriptions,
and administrator functions require separate security controls.

### Database and Authentication Testing

#### Database Connectivity

- Supabase Auth connectivity: PASSED.
- Temporary database table creation: PASSED.
- Database read operation: PASSED.
- Database write operation: PASSED.
- Temporary database table removal: PASSED.
- Temporary API route removal: PASSED.

Total: 6/6 PASSED.

#### Email Verification Interface

- Verification success interface tested.
- Verification failure interface tested.
- Missing callback code handling tested.
- Multilingual verification messages tested.

Recorded Verification Interface Testing: 8/8 PASSED.

Real email confirmation was verified separately
for the development test accounts.

#### Real Login Testing

- Successful login tested.
- Incorrect password rejection tested.
- Nonexistent account rejection tested.
- Supabase last sign-in information verified.
- Login code quality checks performed.

Recorded Real Login Testing: 8/8 PASSED.

#### Profiles and Session Security

1. Authenticated dashboard access: PASSED.
2. Unauthenticated dashboard access rejection: PASSED.
3. Session persistence after browser restart: PASSED.
4. Separate test account dashboard access: PASSED.
5. First account profile read isolation: PASSED.
6. Second account profile read isolation: PASSED.
7. First account unauthorized update prevention: PASSED.
8. Second account unauthorized update prevention: PASSED.
9. Anonymous profile privilege restrictions: PASSED.

Total: 9/9 PASSED.

#### First Account Isolation Result

Visible Profiles: 1
Own Profile: 1
Other Profiles: 0
Result: PASS

#### Second Account Isolation Result

Visible Profiles: 1
Own Profile: 1
Other Profiles: 0
Result: PASS

#### Unauthorized Profile Modification

First Account to Second Account:

Modified Profiles: 0
Result: PASS

Second Account to First Account:

Modified Profiles: 0
Result: PASS

#### Anonymous Database Privileges

SELECT: FALSE
UPDATE: FALSE
INSERT: FALSE
DELETE: FALSE

Result: PASS

These tests verified database privileges and
simulated authenticated database roles.

Additional direct API security tests remain pending.

### Current Release Testing Summary

Database Connectivity Testing: 6/6
Email Verification Interface Testing: 8/8
Real Login Testing: 8/8
Profiles and Session Security: 9/9

Current Release Recorded Passed Tests: 31

### Cumulative Project Testing

Previous Recorded Passed Tests: 141
Current Release Recorded Passed Tests: 31

Total Recorded Passed Test Executions: 172
Total Recorded Test Executions: 180
Deferred Mobile Tests: 8

Some test cases overlap across releases.

These figures represent recorded test executions,
not unique test cases or automated test coverage.

Additional informal database checks are not
included in the cumulative totals.

### Code Quality Checks

#### ESLint

Command: npm.cmd run lint

Latest Dashboard Check: PASSED
Reported Errors: 0

#### TypeScript

Command: npx.cmd tsc --noEmit

Latest Dashboard Check:

No errors reported by project owner.

Final release verification remains pending.

#### Production Build

Command: npm.cmd run build

Previous Authentication Build: PASSED

- Production compilation passed.
- TypeScript compilation passed.
- Static page generation passed.
- Next.js proxy recognition passed.
- Authentication callback route recognition passed.

Final production build including the protected
dashboard changes remains pending.

Stop the development server before running
the final production build.

### Current Application Routes

- / - Homepage.
- /login - Real password login.
- /register - Real email registration.
- /forgot-password - Password recovery interface.
- /auth/callback - Authentication callback.
- /dashboard - Protected dashboard foundation.

Removed Development Route:

- /api/test-supabase

Planned Route:

- /reset-password

### Newly Approved Project Requirements

The following requirements were approved during
the current development session.

They are planned features and are not yet implemented.

#### Additional Authentication

- Google OAuth login.
- Six-digit Email OTP login.
- Remember Me functionality.
- Secure account linking.
- Verified identity before account linking.
- Duplicate account prevention.
- Secure logout.
- Session expiration management.
- Session revocation management.
- Cross-device language synchronization.

Future Authentication Methods:

- Apple login.
- SMS OTP login.
- WhatsApp OTP login.

#### Transaction Edit History

- Transaction creation history.
- Transaction modification history.
- Transaction deletion history.
- Transaction restoration history.
- Receipt activity history.
- Daily settlement history.
- Authorized reopening history.
- Acting user identity.
- Acting user role.
- Original transaction amount.
- Updated transaction amount.
- Original field values.
- Updated field values.
- Modification timestamp.
- Modification reason where required.
- Database-generated audit records.
- Append-only audit history.
- Restricted audit history access.
- Independent audit log backup.
- Audit log integrity monitoring.
- Accurate financial total recalculation.
- Duplicate financial calculation prevention.

#### Automatic Account Lock

- Optional 24-hour account lock.
- Optional 48-hour account lock.
- Optional 72-hour account lock.
- Default account lock period of 72 hours.
- Asia/Kuala_Lumpur timezone.
- Lock calculation from end of accounting date.
- Account lock status indicator.
- Account lock countdown.
- Prevent new transactions on locked dates.
- Prevent editing locked transactions.
- Prevent deleting locked transactions.
- Prevent restoring transactions into locked dates.
- Prevent changing locked transaction dates.
- Prevent modifying locked receipts.
- Prevent reopening locked accounting dates.
- Apply lock restrictions to owners and staff.
- Apply lock restrictions to application administrators.
- Database-level lock enforcement.
- Server-side lock enforcement.
- Prevent client clock manipulation.
- Prevent direct API lock bypass.
- Prevent lock configuration changes from unlocking old records.
- Historical adjustment transactions.
- Adjustment links to original transactions.
- Required adjustment reasons.
- Preserve original financial records.
- Record adjustment audit history.
- Document privileged database administrator limitations.

#### Data Security

- Row Level Security on user-facing data tables.
- Account book data isolation.
- Private receipt storage.
- Temporary authorized file URLs.
- Least privilege access.
- Secure PIN hashing.
- Server-side authorization.
- Database-level authorization.
- API authentication.
- API authorization.
- API rate limiting.
- Registration rate limiting.
- Login rate limiting.
- CAPTCHA protection where appropriate.
- SQL Injection protection.
- Cross-Site Scripting protection.
- Cross-Site Request Forgery protection.
- Broken access control protection.
- Secure secret management.
- Secure HTTP headers.
- Content Security Policy.
- HTTPS enforcement.
- Encryption in transit.
- Encryption at rest.
- Additional sensitive field encryption where appropriate.
- Malicious file detection.
- File content validation.
- File upload limits.
- DDoS protection.
- Bot protection.
- Dependency vulnerability monitoring.
- Administrator two-factor authentication.

#### Backup and Recovery

- Daily automatic database backup.
- Separate receipt file backup.
- Separate image backup.
- Separate PDF backup.
- Encrypted backup storage.
- Independent offsite backup.
- Database schema backup.
- Database function backup.
- Database trigger backup.
- Database permission backup.
- Row Level Security policy backup.
- Version-controlled SQL migrations.
- Independent audit log backup.
- Independent security log backup.
- Backup integrity verification.
- Backup failure monitoring.
- Backup failure notifications.
- 30-day trash retention.
- Authorized deleted record restoration.
- Account lock preservation during restoration.
- Disaster recovery procedures.
- Quarterly recovery testing.

#### Security Center

- Central security dashboard.
- Authentication security status.
- Database security status.
- API security status.
- File storage security status.
- Backup security status.
- Administrator security status.
- Dependency security status.
- Continuous security monitoring.
- Automated threat detection.
- Abnormal login detection.
- Brute force detection.
- Suspicious registration detection.
- Abnormal API request detection.
- Abnormal database access detection.
- Cross-account access attempt detection.
- Unauthorized permission change detection.
- Abnormal transaction modification detection.
- Abnormal transaction deletion detection.
- Locked record modification attempt detection.
- Abnormal file access detection.
- Suspicious administrator activity detection.
- Unusual server traffic detection.
- Database schema change detection.
- Backup failure detection.
- Monitoring failure detection.
- Security incident history.
- Security scan history.
- One-click basic security checks.
- Security maintenance schedule.

#### Security Notifications

- Telegram security alerts.
- Email security alerts.
- Critical incident notifications.
- Suspicious login notifications.
- Database permission change notifications.
- Backup failure notifications.
- Monitoring failure notifications.
- Emergency action notifications.
- Alert severity classification.
- Alert delivery monitoring.
- Alert rate limiting.
- Sensitive data protection in notifications.

#### Emergency Kill Switch

- Emergency registration suspension.
- Emergency login suspension.
- Emergency session revocation.
- Emergency transaction write suspension.
- Emergency file upload suspension.
- Emergency file access restriction.
- System-wide read-only mode.
- System maintenance mode.
- Server-side emergency enforcement.
- Database-level emergency enforcement where applicable.
- Prevent direct API bypass.
- Restricted emergency control access.
- Administrator identity verification.
- Emergency action confirmation.
- Emergency action audit history.
- Emergency credential revocation.
- Emergency secret rotation.
- Controlled service restoration.
- Emergency access recovery procedures.

#### Initial Penetration Testing

The following 25 security tests are planned
before public production launch.

1. Brute force protection.
2. Email verification bypass protection.
3. Forged authentication state protection.
4. Administrator privilege escalation protection.
5. Revoked and logged-out session protection.
6. Unauthorized cross-account data reading.
7. Unauthorized cross-account transaction modification.
8. Unauthorized cross-account account book deletion.
9. SQL Injection protection.
10. Locked accounting record modification protection.
11. Cross-Site Scripting protection.
12. Cross-Site Request Forgery protection.
13. Member permission bypass protection.
14. Subscription restriction bypass protection.
15. Financial settlement manipulation protection.
16. Unauthorized receipt access.
17. Malicious file upload protection.
18. Oversized file upload protection.
19. Controlled high-volume request protection.
20. Sensitive key and configuration exposure.
21. Security incident detection.
22. Telegram and Email security alerts.
23. Emergency Kill Switch.
24. Database damage simulation and recovery.
25. Security audit log integrity.

Initial Penetration Testing Status: NOT STARTED
Initial Penetration Testing Progress: 0/25

Additional feature-specific security tests
are documented in PROJECT_PLAN.md and PROGRESS.md.

All active penetration tests must be authorized
and performed within approved testing scope.

Use isolated test environments and synthetic data.

Do not perform destructive tests against
real customer accounts or production records.

Follow applicable third-party provider testing rules.

#### Proposed Security Testing Tools

- OWASP ZAP.
- Burp Suite Community Edition.
- Postman.
- Chrome DevTools.
- npm audit.
- GitHub Dependabot.
- k6.
- PostgreSQL permission tests.
- Automated application security tests.

These tools have not yet been configured
as a complete security testing system.

#### Security Maintenance Schedule

Continuous:

- Security monitoring.
- Authentication monitoring.
- Database access monitoring.
- Administrator activity monitoring.
- System health monitoring.

Daily:

- Database backup.
- Receipt file backup.
- Backup completion verification.

Weekly:

- Dependency vulnerability checks.
- Security update review.
- Security alert review.

Monthly:

- Authorized web vulnerability scanning.
- Database permission review.
- Storage permission review.
- Administrator access review.

Quarterly:

- Risk-based penetration testing.
- Database restoration testing.
- Receipt restoration testing.
- Disaster recovery testing.
- Emergency Kill Switch testing.
- Incident response procedure review.

After Major Updates:

- Security regression testing.
- Authentication security testing.
- Permission testing.
- Financial integrity testing.
- Relevant penetration testing.

Annually:

- Comprehensive security review.
- Privacy compliance review.
- Data retention review.
- Business risk assessment.
- Professional review where necessary.

Critical Vulnerabilities:

- Investigate immediately.
- Contain affected systems.
- Repair vulnerabilities.
- Repeat relevant security tests.
- Do not wait for quarterly testing.

Maintenance Schedule Status: PLANNED

#### Legal and Privacy

- Privacy Policy.
- Terms of Service.
- Malaysian PDPA compliance assessment.
- Data Protection Officer requirement assessment.
- Cross-border data transfer assessment.
- Business registration requirement assessment.
- Customer personal data access procedures.
- Customer personal data correction procedures.
- Customer personal data export procedures.
- Customer account deletion procedures.
- Data retention policy.
- Data breach response procedures.
- Applicable regulatory notification procedures.
- Transparent and restricted support access.
- Logged administrative access.
- Minimum necessary personal data collection.
- No unnecessary identity card collection.
- No collection of bank account passwords.
- No storage of customer credit card details.
- No custody of customer funds.

#### Professional Services Strategy

- Maintain low initial development costs.
- Maintain sustainable operating expenses.
- Assess legal services according to risk and revenue.
- Assess professional security audits according to risk.
- Assess cybersecurity insurance according to budget.
- Review professional support needs as user numbers increase.
- Do not delay mandatory compliance until profitability.
- Seek professional assistance earlier when required.
- Restrict new registrations when operational capacity is exceeded.

Internal Business Review Milestones:

- 100 registered users.
- 500 registered users.
- 1,000 registered users.
- 5,000 registered users.
- 10,000 registered users.
- 20,000 registered users.

These are internal business review targets.

They are not automatic legal requirements
or mandatory lawyer appointment thresholds.

### Known Limitations

- Authentication system is not fully completed.
- Automatic dashboard redirect is not implemented.
- Dashboard interface is not finalized.
- Dashboard translation is pending.
- Dashboard navigation is pending.
- Account settings interface is pending.
- Logout is not implemented.
- Password recovery emails are not implemented.
- Reset password page is not implemented.
- Remember Me behavior is not implemented.
- Google OAuth is not implemented.
- Email OTP is not implemented.
- Account linking is not implemented.
- Session expiration policy is not finalized.
- Session revocation workflow is not implemented.
- Complete authentication rate limit testing is pending.
- Own-profile authorized update testing is pending.
- Direct API authorization testing is pending.
- Cross-device email verification testing is pending.
- Same-browser callback session testing is incomplete.
- Cross-device language synchronization is unavailable.
- Email format validation does not establish ownership.
- Internationalized email addresses are not fully supported.
- Mobile interface testing is deferred.
- Real-device compatibility testing is pending.
- Account book management is not implemented.
- Financial transaction management is not implemented.
- Transaction edit history is not implemented.
- Automatic account locking is not implemented.
- Receipt management is not implemented.
- Subscription management is not implemented.
- Platform administrator roles are not implemented.
- Automated database backups are not configured.
- Automated receipt backups are not configured.
- Security Center is not implemented.
- Continuous security monitoring is not implemented.
- Emergency Kill Switch is not implemented.
- Complete penetration testing is pending.
- Terms of Service are not finalized.
- Privacy Policy is not finalized.
- Subscription pricing is not finalized.
- Production deployment is not configured.

The two development test accounts are ordinary users.

The display name Daily Account Admin does not
grant platform administrator privileges.

Email verification messages displayed through
URL parameters are informational only.

The project is not ready for production use.

### Database Migration Backup

Planned Migration Contents:

- Profiles table structure.
- Profile creation function.
- Profile timestamp update function.
- Profile creation trigger.
- Profile timestamp update trigger.
- Explicit database grants.
- Row Level Security configuration.
- Profiles access policies.
- Database verification procedures.

Migration Backup Status: PENDING

SQL migration reproducibility must be tested
in an isolated database environment.

GitHub source code backup does not replace
database or receipt file backups.

### Development Cost

Next.js: RM0.00
React: RM0.00
TypeScript: RM0.00
Tailwind CSS: RM0.00
Lucide React: RM0.00
GitHub: RM0.00
Supabase Free Plan: RM0.00
Local Development: RM0.00

Total Recorded Development Cost: RM0.00

Future operating expenses are not finalized.

### Release Checklist

- [x] Verify Supabase connectivity.
- [x] Verify database read operations.
- [x] Verify database write operations.
- [x] Create profiles database table.
- [x] Configure automatic profile creation.
- [x] Configure profiles database permissions.
- [x] Configure profiles Row Level Security.
- [x] Implement real account registration.
- [x] Implement email confirmation.
- [x] Implement real password login.
- [x] Implement basic session management.
- [x] Create protected dashboard foundation.
- [x] Complete profiles and session security tests.
- [x] Update PROJECT_PLAN.md.
- [x] Update PROGRESS.md.
- [ ] Save updated CHANGELOG.md.
- [ ] Save SQL migration backup.
- [ ] Complete final ESLint verification.
- [ ] Complete final TypeScript verification.
- [ ] Complete final production build.
- [ ] Update package version to 0.3.0.
- [ ] Verify .env.local is excluded from Git.
- [ ] Review current Git working tree.
- [ ] Review final staged files.
- [ ] Verify no secrets are staged.
- [ ] Verify no customer data is staged.
- [ ] Create release commit.
- [ ] Push release to GitHub.
- [ ] Verify remote backup.
- [ ] Verify clean Git working tree.

### GitHub Backup

Version: 0.3.0
Status: PENDING

Proposed Commit Description:

Release v0.3.0 - Authentication foundation and protected dashboard

Commit hash will be confirmed after the release commit.

---

## [0.2.1] - 2026-11-30

Title: Global Language, Validation and Supabase Foundation

Status: COMPLETED

### Added

#### Global Language System

- Global language state management.
- Reusable language selection component.
- English homepage translations.
- Simplified Chinese homepage translations.
- Bahasa Melayu homepage translations.
- Homepage translation dictionary.
- Browser localStorage language persistence.
- Cross-page language synchronization.
- Cross-tab language synchronization.
- Language preference persistence after refresh.
- Dynamic HTML document language updates.
- Multilingual copyright messages.
- Multilingual form validation messages.

#### Shared Components

- components/language-switcher.tsx

#### Shared Libraries

- lib/language.ts
- lib/home-translations.ts
- lib/validation.ts

#### Email Validation

- Reusable email validation function.
- Reusable email normalization function.
- Required email validation.
- Maximum email length validation.
- Maximum local part length validation.
- Domain format validation.
- Minimum domain suffix length validation.
- Consecutive dot rejection.
- Multiple @ symbol rejection.
- Leading and trailing whitespace normalization.
- Support for valid multi-level domains.
- Support for valid email plus addressing.

#### Login Validation

- Strengthened email format validation.
- Required email validation.
- Required password validation.
- Simultaneous email and password error messages.
- Red input borders for invalid fields.
- Inline multilingual error messages.
- Automatic error clearing when input changes.
- Automatic clearing of outdated submission notices.
- Accessible validation error descriptions.
- Email input autocomplete configuration.
- Disabled automatic email capitalization.
- Disabled email spell checking.

#### Registration Validation

- Strengthened email format validation.
- Required email validation.
- Required full name validation.
- Minimum password length validation.
- Password confirmation validation.
- Terms agreement validation.
- Red email input border for invalid addresses.
- Inline multilingual email error messages.
- Automatic error clearing when email changes.
- Automatic clearing of outdated submission notices.
- Full name whitespace normalization.
- Accessible email validation error descriptions.

#### Forgot Password Validation

- Strengthened email format validation.
- Required email validation.
- Red input border for invalid email addresses.
- Inline multilingual validation messages.
- Automatic error clearing when email changes.
- Automatic clearing of outdated submission notices.
- Accessible validation error descriptions.

#### Supabase Foundation

- Created Daily Account Supabase project.
- Configured Singapore database region.
- Configured Supabase Free plan.
- Enabled Data API.
- Enabled automatic Row Level Security for new tables.
- Disabled automatic API grants for new tables.
- Configured local environment variables.
- Configured Supabase project URL.
- Configured Supabase publishable key.
- Created browser-side Supabase client.
- Created server-side Supabase client.
- Created authentication session proxy foundation.
- Created Next.js root proxy configuration.
- Verified proxy recognition during production build.

#### Supabase Integration Files

- lib/supabase/client.ts
- lib/supabase/server.ts
- lib/supabase/proxy.ts
- proxy.ts

### Changed

- Replaced independent language selectors with a shared component.
- Updated homepage to support three languages.
- Updated login page to use global language preferences.
- Updated registration page to use global language preferences.
- Updated forgot password page to use global language preferences.
- Replaced browser-native form validation with custom validation.
- Improved multilingual validation consistency.
- Improved invalid input feedback.
- Improved accessibility of validation messages.
- Improved authentication navigation flexibility.
- Updated Chinese free personal accounting description.
- Updated PROGRESS.md with detailed development records.
- Updated project version to 0.2.1.

### Fixed

- Language preferences resetting between pages.
- Language preferences resetting after page refresh.
- Inconsistent language settings between browser tabs.
- Homepage previously supporting English only.
- Validation messages remaining in the previous language.
- Invalid email addresses with single-letter domain suffixes.
- Email addresses without a domain suffix.
- Email addresses containing multiple @ symbols.
- Email addresses containing consecutive dots.
- Outdated validation errors after input changes.
- Outdated submission notices after form changes.
- Next.js proxy export configuration issue.

### Dependencies

- Added @supabase/supabase-js.
- Added @supabase/ssr.

Existing dependencies retained:

- Next.js
- React
- TypeScript
- Tailwind CSS
- Lucide React

### Security Foundation

- Local environment variables configured.
- .env.local excluded from Git.
- Git working tree reviewed before staging.
- Supabase publishable key used for browser integration.
- Service role credentials must remain server-side only.
- Database passwords must not be committed.
- Explicit database grants required for new tables.
- Appropriate Row Level Security policies required.
- Session proxy foundation prepared.

At the time of this release, actual database
connectivity and authentication remained unverified.

These areas were subsequently developed in version 0.3.0.

### Testing

#### Global Language Testing

- Homepage: 10/10 passed.
- Login: 10/10 passed.
- Registration: 15/15 passed.

Subtotal: 35/35 passed.

#### Strengthened Validation Testing

- Forgot password: 12/12 passed.
- Registration: 17/17 passed.
- Login: 17/17 passed.

Subtotal: 46/46 passed.

#### Global Integration Testing

- Cross-page language synchronization: passed.
- Language persistence after refresh: passed.
- Cross-tab language synchronization: passed.
- Global language integration: 10/10 passed.

#### Mobile Interface Testing

Status: DEFERRED

- Homepage mobile layout.
- Login mobile layout.
- Registration mobile layout.
- Forgot password mobile layout.
- Horizontal overflow.
- Mobile language selector.
- Input and button overlap.
- Three-language mobile display.

Mobile tests completed: 0/8.

Mobile testing must be completed before production launch.

#### Release Testing Summary

Global Language Testing: 35/35
Strengthened Validation Testing: 46/46
Global Integration Testing: 10/10
Deferred Mobile Testing: 0/8

Passed Test Executions: 91
Deferred Tests: 8

#### Cumulative Project Testing at Release

Previous Interface Testing: 50/50
Current Release Passed Tests: 91

Total Passed Test Executions: 141
Total Recorded Test Executions: 149
Deferred Tests: 8

Some test cases overlap across releases.

These figures represent recorded test executions,
not unique test cases or automated test coverage.

### Code Quality Checks

#### ESLint

Command: npm.cmd run lint
Result: PASSED
Reported Errors: 0

#### TypeScript

Command: npx.cmd tsc --noEmit
Result: PASSED
Reported Errors: 0

#### Production Build

Command: npm.cmd run build
Result: PASSED

- Production compilation passed.
- TypeScript compilation passed.
- Page data collection passed.
- Static page generation passed.
- Page optimization passed.
- Next.js proxy recognition passed.

Total Code Quality Checks: 3/3 PASSED

### Application Routes at Release

- /
- /login
- /register
- /forgot-password

All application pages compiled successfully.

### Known Limitations at Release

- Actual Supabase connectivity was not verified.
- Server-side authentication was not fully implemented.
- User profiles table was not created.
- Database access policies were not configured.
- Real account registration was unavailable.
- Real account login was unavailable.
- Email verification was unavailable.
- Password reset emails were unavailable.
- Remember Me was interface only.
- Authenticated route protection was not implemented.
- Email validation was client-side only.
- Email format validation did not verify ownership.
- Internationalized email addresses were not fully supported.
- Language preferences were stored in the current browser.
- Cross-device language synchronization was unavailable.
- Homepage financial data was illustrative.
- User dashboard was not implemented.
- Account book interface was not implemented.
- Accounting features were not implemented.
- Mobile interface testing was deferred.
- Real-device compatibility testing was pending.
- Terms of Service were not finalized.
- Privacy Policy was not finalized.
- Subscription pricing was not finalized.
- Automated security testing was pending.
- Production deployment was not configured.

The project was not ready for production use.

### Development Cost

Next.js: RM0.00
React: RM0.00
TypeScript: RM0.00
Tailwind CSS: RM0.00
Lucide React: RM0.00
GitHub: RM0.00
Supabase Free Plan: RM0.00
Local Development: RM0.00

Total Recorded Development Cost: RM0.00

### Release Checklist

- [x] Global language implementation.
- [x] Homepage translation.
- [x] Authentication page language synchronization.
- [x] Shared email validation.
- [x] Forgot password validation.
- [x] Registration validation.
- [x] Login validation.
- [x] Global language integration testing.
- [x] ESLint check.
- [x] TypeScript check.
- [x] Production build.
- [x] Git ignore check.
- [x] Git working tree review.
- [x] Update PROGRESS.md.
- [x] Update package version to 0.2.1.
- [x] Review final staged files.
- [x] Create release commit.
- [x] Push release to GitHub.
- [x] Verify remote backup.

Deferred:

- Mobile interface testing.
- Real-device compatibility testing.

### GitHub Backup

Status: COMPLETED
Commit: 5986698

Description:

Release v0.2.1 - Global language, validation and Supabase foundation

---

## [0.2.0] - 2026-11-30

Title: Homepage and Authentication UI

Status: COMPLETED

### Added

#### Brand and Homepage

- Daily Account brand identity.
- Green and cream color theme.
- Responsive homepage layout.
- Navigation header.
- Dashboard preview with sample financial data.
- Daily accounting feature introduction.
- Receipt management feature introduction.
- Shared account book feature introduction.
- Financial reports feature introduction.
- Privacy and security feature introduction.
- Mobile-friendly feature introduction.
- About Daily Account section.
- Homepage call-to-action section.
- Website footer.

#### Login Interface

- Email input.
- Password input.
- Show and hide password.
- Remember Me checkbox.
- Forgot password navigation.
- Registration navigation.
- Form validation.
- Development status message.

#### Registration Interface

- Full name input.
- Email input.
- Password input.
- Confirm password input.
- Password strength indicator.
- Password requirement indicators.
- Minimum password length validation.
- Password confirmation validation.
- Show and hide password.
- Terms and privacy agreement checkbox.
- Login navigation.
- Registration validation message.

#### Forgot Password Interface

- Email input.
- Email format validation.
- Password reset request interface.
- Return to login navigation.
- Development status message.

#### Language Support

- English authentication interface.
- Chinese authentication interface.
- Malay authentication interface.
- Independent language selectors.

#### Navigation

- Homepage login button.
- Homepage registration button.
- Hero section sign-in button.
- Hero section registration button.
- Features navigation.
- About navigation.
- Footer login link.
- Footer registration link.
- Navigation between authentication pages.

### Changed

- Replaced the default Next.js homepage.
- Improved mobile navigation layout.
- Updated PROGRESS.md.
- Updated project version to 0.2.0.

### Dependencies

- Added lucide-react.

### Testing

- Login interface: 10/10 passed.
- Registration interface: 15/15 passed.
- Forgot password interface: 10/10 passed.
- Homepage navigation: 15/15 passed.

Total: 50/50 manual interface tests passed.

### Known Limitations at Release

- Supabase was not connected.
- Real account registration was unavailable.
- Real account login was unavailable.
- Email verification was unavailable.
- Password reset emails were unavailable.
- Remember Me was interface only.
- Global language preferences were not implemented.
- Homepage was English only.
- Dashboard financial data was illustrative.
- Terms of Service were not finalized.
- Privacy Policy was not finalized.
- User dashboard was not implemented.
- Accounting features were not implemented.
- Automated security testing was pending.

### Development Cost

Total recorded development cost: RM0.00

### GitHub Backup

Status: COMPLETED
Commit: f756c75

Description:

Release v0.2.0 - Homepage and authentication UI

---

## [0.1.0] - 2026-11-30

Title: Initial Project Setup

Status: COMPLETED

### Added

- Initial Daily Account project.
- Next.js framework.
- TypeScript configuration.
- Tailwind CSS configuration.
- App Router configuration.
- Local development environment.
- PROJECT_PLAN.md.
- PROGRESS.md.
- CHANGELOG.md.
- Git version control.
- Private GitHub repository.
- Initial GitHub backup.

### Development Cost

Total recorded development cost: RM0.00

### GitHub Backup

Status: COMPLETED
Commit: 710a69b

Description:

Initial Daily Account project setup

---

## Upcoming Version [0.3.1]

Title: Authentication Completion and Dashboard Improvements

Status: PLANNED

### STEP 7.10 - Dashboard Foundation Completion

- Complete dashboard visual design.
- Add English dashboard translations.
- Add Simplified Chinese dashboard translations.
- Add Bahasa Melayu dashboard translations.
- Add shared language switcher.
- Implement automatic login redirect.
- Create dashboard navigation foundation.
- Complete dashboard interface testing.

### STEP 7.11 - Logout

- Implement secure logout.
- Implement session cleanup.
- Redirect users after logout.
- Verify protected route rejection after logout.
- Verify logged-out session behavior.

### STEP 7.12 - Password Recovery

- Connect forgot password page to Supabase.
- Implement real password recovery emails.
- Create reset password page.
- Implement password recovery callback.
- Implement new password validation.
- Implement password update.
- Test expired recovery links.
- Test reused recovery links.
- Complete password recovery testing.

### STEP 7.13 - Remember Me

- Define session persistence behavior.
- Implement Remember Me functionality.
- Verify browser session behavior.
- Verify selected persistence behavior.
- Verify security limitations.

### STEP 7.14 - Google OAuth

- Configure Google OAuth provider.
- Configure Google authentication callback.
- Create Google login interface.
- Implement Google authentication.
- Verify Google login behavior.
- Verify Google OAuth security.

### STEP 7.15 - Email OTP

- Implement six-digit Email OTP login.
- Create verification code interface.
- Implement OTP verification.
- Implement resend restrictions.
- Verify OTP expiration.
- Verify OTP rate limiting.

### STEP 7.16 - Account Linking

- Implement secure account linking.
- Verify account ownership.
- Prevent unauthorized identity linking.
- Prevent duplicate accounts.
- Verify linked authentication methods.
- Complete account linking security testing.

### STEP 7.17 - Complete Account Security Testing

- Verify authorized profile updates.
- Verify anonymous direct API restrictions.
- Verify authenticated direct API isolation.
- Verify logout security.
- Verify session expiration.
- Verify session revocation.
- Verify password recovery security.
- Verify Google OAuth security.
- Verify Email OTP security.
- Verify account linking security.
- Complete authentication regression testing.
- Run ESLint checks.
- Run TypeScript checks.
- Run production build.
- Update development documentation.
- Back up release to GitHub.

---

## Future Version Roadmap

### [0.4.0] - Planned

Core Accounting

- Multiple account books.
- Personal account books.
- Family account books.
- Business account books.
- Custom account book appearance.
- Daily income.
- Daily expenses.
- Transaction categories.
- Payment methods.
- Financial calculations.
- Daily opening cash balance.
- Actual closing cash balance.
- Cash difference calculation.
- Daily settlement.
- Transaction history.
- Transaction edit history.
- Database-generated audit records.
- Automatic account locking.
- 24-hour lock option.
- 48-hour lock option.
- 72-hour lock option.
- Default 72-hour lock.
- Historical accounting adjustments.
- Financial integrity testing.
- Receipt uploads.

### [0.5.0] - Planned

Business Features

- Shared account books.
- Member invitations.
- Owner and staff permissions.
- Admin and manager permissions.
- Viewer permissions.
- Custom member permissions.
- Individual member PIN.
- PIN attempt rate limiting.
- Personal advances and repayments.
- Partial reimbursements.
- Accounts receivable.
- Accounts payable.
- Partial debt payments.
- Wallet management.
- Wallet transfers.
- Duplicate financial calculation prevention.
- Activity logs.
- Central receipt management.
- Multiple receipt attachments.
- PDF receipt uploads.
- Camera and gallery uploads.
- Private receipt access.
- Business permission testing.

### [0.6.0] - Planned

Reports and Savings

- Daily financial reports.
- Weekly financial reports.
- Monthly financial reports.
- Yearly financial reports.
- Custom date range reports.
- Income and expense charts.
- Category breakdown.
- Savings goals.
- Daily savings targets.
- Financial record exports.
- Receipt record exports.
- CSV export.
- Excel export.
- PDF export.
- Financial reconciliation testing.

### [0.7.0] - Planned

Platform Management

- Super admin dashboard.
- User management.
- Subscription management.
- Free, Pro, and Business plans.
- Payment integration.
- Storage limits.
- Account book limits.
- Member limits.
- Restricted support access.
- Administrative access logs.
- Platform owner subscription exemption.
- Registered user statistics.
- Active user statistics.
- Revenue statistics.
- Storage usage monitoring.
- Account suspension.
- System announcements.
- Customer support management.

### [0.8.0] - Planned

Advanced Security and Testing

- Administrator two-factor authentication.
- Database security review.
- Storage security review.
- API security review.
- Private receipt storage.
- Image compression.
- Upload limits.
- Malicious file detection.
- Secure HTTP headers.
- Content Security Policy.
- API rate limiting.
- Authentication rate limiting.
- DDoS protection.
- Bot protection.
- Dependency vulnerability monitoring.
- 30-day trash system.
- Daily database backups.
- Separate receipt file backups.
- Encrypted offsite backups.
- Independent security log backups.
- Database schema backups.
- Backup integrity verification.
- Backup failure monitoring.
- Backup restoration testing.
- Security Center.
- Continuous security monitoring.
- Automated threat detection.
- Telegram security alerts.
- Email security alerts.
- Emergency Kill Switch.
- System-wide read-only mode.
- Maintenance mode.
- Emergency session revocation.
- Incident response procedures.
- Initial 25 penetration tests.
- Additional feature-specific security tests.
- Security regression testing.
- Financial calculation testing.
- Account lock security testing.
- Audit log integrity testing.
- Mobile and desktop compatibility testing.
- Controlled load testing.
- Disaster recovery testing.
- Monthly vulnerability scanning.
- Quarterly penetration testing.
- Quarterly recovery testing.
- Security maintenance documentation.
- Final security review.

### [0.9.0] - Planned

Pre-launch Preparation

- Finalize Privacy Policy.
- Finalize Terms of Service.
- Review applicable Malaysian legal requirements.
- Complete PDPA compliance assessment.
- Assess Data Protection Officer requirements.
- Assess cross-border data transfer requirements.
- Assess business registration requirements.
- Create customer privacy request procedures.
- Create account deletion procedures.
- Create data breach response procedures.
- Obtain professional advice where required.
- Configure domain name.
- Configure production hosting.
- Configure production database.
- Separate development and production environments.
- Configure production email service.
- Configure production authentication callbacks.
- Configure HTTPS.
- Verify production secret management.
- Complete production testing.
- Complete beta testing.
- Complete backup and recovery verification.
- Complete security approval.
- Complete legal and privacy approval.
- Confirm operating budget.
- Confirm security maintenance schedule.

### [1.0.0] - Planned

Official Website Release

- Launch Daily Account website.
- Enable approved commercial features.
- Monitor production performance.
- Monitor security and reliability.
- Monitor backup completion.
- Monitor security alert delivery.
- Collect user feedback.
- Review operating expenses.
- Review professional support requirements.
- Perform scheduled security maintenance.
- Perform quarterly penetration testing.
- Perform quarterly recovery testing.
- Continue fixing security vulnerabilities.

### Mobile Application - Future Release

- Progressive Web App.
- Mobile installation support.
- Android application.
- iOS application.
- Mobile authentication security.
- Mobile data protection.
- Mobile application security testing.
- Mobile privacy compliance.
- Application store preparation.
- Application store publishing.

### Additional Future Features

- Apple login.
- SMS OTP login.
- WhatsApp OTP login.
- Push notifications.
- Payment reminders.
- Recurring transactions.
- Receipt OCR.
- AI financial summaries.
- Bank statement import.
- Optional accounting integrations.
- Additional currency support.
- Additional language support.

Future version numbers and feature assignments
are provisional and may change during development.

---

## Version History

| Version | Description | Status |
|---------|-------------|--------|
| 0.1.0 | Initial project setup | Completed |
| 0.2.0 | Homepage and authentication UI | Completed |
| 0.2.1 | Global language, validation and Supabase foundation | Completed |
| 0.3.0 | Authentication foundation and protected dashboard | Prepared |
| 0.3.1 | Authentication completion and dashboard improvements | Planned |
| 0.4.0 | Core accounting | Planned |
| 0.5.0 | Business features | Planned |
| 0.6.0 | Reports and savings | Planned |
| 0.7.0 | Platform management | Planned |
| 0.8.0 | Advanced security and penetration testing | Planned |
| 0.9.0 | Pre-launch and compliance preparation | Planned |
| 1.0.0 | Official website release | Planned |
| TBD | Mobile application | Planned |

---

## Project Information

Project: Daily Account

Repository:
https://github.com/67tmwyydyc-stack/daily-account

Repository Visibility: Private

Branch: main

Project Status: In Development

Production Status: NOT LAUNCHED

Current Version: 0.2.1

Upcoming Version: 0.3.0

Latest Confirmed GitHub Backup: 0.2.1

Latest Confirmed Commit: 5986698

Current Development Checkpoint: STEP 7.9.17

Next Feature Development Step: STEP 7.10

Estimated Overall Project Progress: 16%

Estimated Basic Personal Website Progress: 35%

Estimated Commercial Website Progress: 20%

Total Recorded Passed Test Executions: 172

Total Recorded Test Executions: 180

Deferred Mobile Tests: 8

Profiles and Session Security Tests: 9/9 PASSED

Initial Penetration Testing: 0/25

Final Release Code Quality Checks: PENDING

SQL Migration Backup: PENDING

Total Recorded Development Cost: RM0.00

---

## Development Principles

- Maintain essential security throughout development.
- Complete core features before advanced security work.
- Complete advanced security before public launch.
- Protect free and paid users equally.
- Maintain accurate financial records.
- Minimize unnecessary personal data collection.
- Never expose secret credentials.
- Never use real customer data during security testing.
- Never treat passed security tests as proof of complete security.
- Maintain independent database and receipt backups.
- Perform regular security maintenance after launch.
- Maintain applicable legal and privacy compliance.
- Increase professional support according to risk and revenue.
- Never delay mandatory compliance until profitability.
- Never launch before required security approval.

---

End of Changelog

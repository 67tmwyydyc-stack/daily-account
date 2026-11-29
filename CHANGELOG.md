
# Daily Account - Changelog

All notable changes to this project will be documented here.

---

## [0.2.1] - 2026-11-30

Status: Prepared for release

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
- Prepared project version 0.2.1.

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

Security implementation is not complete.

Actual database connectivity, authentication,
authorization, and user isolation still require testing.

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

Mobile testing must be completed before
production launch.

#### Current Release Testing Summary

Global Language Testing: 35/35
Strengthened Validation Testing: 46/46
Global Integration Testing: 10/10
Deferred Mobile Testing: 0/8

Passed Test Executions: 91
Deferred Tests: 8

#### Cumulative Project Testing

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

### Current Routes

- /
- /login
- /register
- /forgot-password

All current application pages compiled successfully.

### Known Limitations

- Actual Supabase connectivity is not verified.
- Server-side authentication is not fully implemented.
- User profiles table is not created.
- Database access policies are not configured.
- Real account registration is unavailable.
- Real account login is unavailable.
- Email verification is unavailable.
- Password reset emails are unavailable.
- Remember me is currently interface only.
- Authenticated route protection is not implemented.
- Email validation is currently client-side only.
- Email format validation does not verify ownership.
- Internationalized email addresses are not fully supported.
- Language preferences are stored in the current browser.
- Cross-device language synchronization is unavailable.
- Homepage financial data is illustrative.
- User dashboard is not implemented.
- Account book interface is not implemented.
- Accounting features are not implemented.
- Mobile interface testing has been deferred.
- Real-device compatibility testing is pending.
- Terms of Service are not finalized.
- Privacy Policy is not finalized.
- Subscription pricing is not finalized.
- Automated security testing is pending.
- Production deployment is not configured.

The project is not ready for production use.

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
- [ ] Update package version to 0.2.1.
- [ ] Review final staged files.
- [ ] Create release commit.
- [ ] Push release to GitHub.
- [ ] Verify remote backup.

Deferred:

- Mobile interface testing.
- Real-device compatibility testing.

---

## [0.2.0] - 2026-11-30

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
- Remember me checkbox.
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

### Known Limitations

- Supabase is not connected.
- Real account registration is unavailable.
- Real account login is unavailable.
- Email verification is unavailable.
- Password reset emails are unavailable.
- Remember me is currently interface only.
- Global language preferences are not implemented.
- Homepage is currently English only.
- Dashboard financial data is illustrative.
- Terms of Service are not finalized.
- Privacy Policy is not finalized.
- User dashboard is not implemented.
- Accounting features are not implemented.
- Automated security testing is pending.

### Development Cost

Total development cost: RM0.00

### GitHub Backup

Status: COMPLETED
Commit: f756c75

Description:
Release v0.2.0 - Homepage and authentication UI

---

## [0.1.0] - 2026-11-30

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

Total development cost: RM0.00

### GitHub Backup

Status: COMPLETED
Commit: 710a69b

Description:
Initial Daily Account project setup

---

## Upcoming Version [0.3.0]

### Planned

#### Database and Authentication

- Verify actual Supabase connectivity.
- Verify server-side authentication behavior.
- Create user profiles table.
- Configure explicit database grants.
- Configure Row Level Security policies.
- Implement real account registration.
- Implement server-side validation.
- Implement email verification.
- Implement real account login.
- Implement session management.
- Implement remember me behavior.
- Protect authenticated routes.
- Create reset password page.
- Implement password reset.
- Implement logout.
- Configure authentication rate limits.
- Test account isolation.
- Test authentication security.

#### User Dashboard

- Create authenticated user dashboard.
- Display authenticated user information.
- Create dashboard navigation.
- Create account book interface.
- Prepare core accounting development.

#### Testing

- Complete authentication functionality testing.
- Complete database access testing.
- Complete session management testing.
- Complete password reset testing.
- Complete security testing.
- Resume deferred mobile interface testing.
- Run ESLint checks.
- Run TypeScript checks.
- Run production build.
- Update development documentation.
- Backup release to GitHub.

---

## Future Version Roadmap

### [0.4.0] - Planned

Core Accounting

- Multiple account books.
- Daily income.
- Daily expenses.
- Transaction categories.
- Financial calculations.
- Daily settlement.
- Transaction history.
- Receipt uploads.

### [0.5.0] - Planned

Business Features

- Shared account books.
- Member invitations.
- Owner and staff permissions.
- Individual member PIN.
- Personal advances and repayments.
- Accounts receivable.
- Accounts payable.
- Wallet management.
- Activity logs.

### [0.6.0] - Planned

Reports and Savings

- Financial reports.
- Income and expense charts.
- Category breakdown.
- Savings goals.
- Financial record exports.
- Receipt record exports.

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

### [0.8.0] - Planned

Security and Testing

- Admin two-factor authentication.
- Database security review.
- Storage security review.
- Private receipt storage.
- Image compression.
- Upload limits.
- 30-day trash system.
- Daily database backups.
- Separate file backups.
- Backup restoration testing.
- Financial calculation testing.
- Mobile and desktop compatibility testing.
- Final security review.

### [0.9.0] - Planned

Pre-launch Preparation

- Finalize legal documents.
- Review legal requirements.
- Configure domain name.
- Configure production hosting.
- Configure production database.
- Configure production email service.
- Configure HTTPS.
- Complete production testing.

### [1.0.0] - Planned

Official Website Release

- Launch Daily Account website.
- Enable approved commercial features.
- Monitor production performance.
- Monitor security and reliability.
- Collect user feedback.

### Mobile Application - Future Release

- Progressive Web App.
- Mobile installation support.
- Android application.
- iOS application.
- Application store preparation.
- Application store publishing.

Future version numbers and feature assignments
are provisional and may change during development.

---

## Version History

| Version | Description | Status |
|---------|-------------|--------|
| 0.1.0 | Initial project setup | Completed |
| 0.2.0 | Homepage and authentication UI | Completed |
| 0.2.1 | Global language, validation and Supabase foundation | Prepared |
| 0.3.0 | Database and authentication | Planned |
| 0.4.0 | Core accounting | Planned |
| 0.5.0 | Business features | Planned |
| 0.6.0 | Reports and savings | Planned |
| 0.7.0 | Platform management | Planned |
| 0.8.0 | Security and testing | Planned |
| 0.9.0 | Pre-launch preparation | Planned |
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

Current Version: 0.2.0

Upcoming Version: 0.2.1

Latest Confirmed GitHub Backup: 0.2.0

Estimated Overall Project Progress: 12%

Total Passed Manual Test Executions: 141

Deferred Mobile Tests: 8

Code Quality Checks: 3/3 PASSED

Total Recorded Development Cost: RM0.00

---

End of Changelog

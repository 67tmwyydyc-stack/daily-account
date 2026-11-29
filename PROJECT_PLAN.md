
# DAILY ACCOUNT - PROJECT PLAN

## 1. Project Overview
- Project Name: Daily Account
- Target Market: Malaysia
- Target Users: Individuals, Families, Small Businesses
- Platform: Web, PWA, Android, iOS
- Currency: MYR (RM) by default
- Timezone: Asia/Kuala_Lumpur
- Languages: Chinese, English, Malay

## 2. Technology Stack
- Frontend: Next.js
- Styling: Tailwind CSS
- Language: TypeScript
- Database: Supabase PostgreSQL
- Authentication: Supabase Auth
- File Storage: Supabase Storage
- Version Control: GitHub
- Hosting: To Be Confirmed

## 3. Account System
- User Registration
- User Login
- Email Verification
- Forgot Password
- Reset Password
- User Profile
- Account Settings
- Account Deletion

## 4. Account Book System
- Create Multiple Account Books
- Personal Account Book
- Family Account Book
- Business Account Book
- Custom Account Book Name
- Custom Logo Upload
- Custom Icon
- Custom Theme Color
- Switch Between Account Books
- Archive Account Books
- Invite Members

## 5. Member Management
- Owner
- Admin
- Manager
- Staff
- Viewer
- Individual User Accounts
- Custom Member Permissions
- Remove Members
- Individual 4-Digit PIN
- Optional PIN for Personal Accounts
- PIN Protection for Business Accounts
- PIN Attempt Rate Limiting
- Server-Side Permission Validation

## 6. Daily Accounting
- Select Accounting Date
- Add Multiple Daily Income Records
- Add Multiple Daily Expense Records
- Custom Income Categories
- Custom Expense Categories
- Transaction Description
- Payment Method
- Transaction Notes
- Edit Transactions
- Delete Transactions
- Automatic Income Calculation
- Automatic Expense Calculation
- Automatic Net Cash Flow Calculation
- Daily Opening Cash Balance
- Actual Closing Cash Balance
- Cash Difference Calculation
- Daily Settlement
- Authorized Reopening of Settled Records
- Daily Accounting History

## 7. Payment Methods
- Cash
- Bank Transfer
- DuitNow QR
- Touch n Go
- Credit Card
- Debit Card
- E-Wallet
- Custom Payment Methods

## 8. Advance and Reimbursement
- Employee Personal Advance
- Manager Personal Advance
- Owner Personal Advance
- Company Reimbursement
- Outstanding Reimbursement
- Partial Reimbursement
- Full Reimbursement
- Reimbursement History
- Prevent Duplicate Expense Calculation

## 9. Debt Management
- Accounts Receivable
- Accounts Payable
- Customer Outstanding Balance
- Supplier Outstanding Balance
- Partial Payment
- Full Payment
- Payment Due Date
- Payment History
- Outstanding Balance Summary

## 10. Wallet Management
- Cash Wallet
- Bank Account
- E-Wallet
- Custom Wallet
- Opening Balance
- Wallet Balance
- Transfer Between Wallets
- Prevent Duplicate Income Calculation

## 11. Savings Goals
- Create Savings Goal
- Target Amount
- Target Date
- Current Savings
- Remaining Amount
- Daily Savings Target
- Savings Progress

## 12. Receipt Management
- Upload Receipt Images
- Upload Payment Screenshots
- Take Photos Using Camera
- Upload From Photo Gallery
- Upload PDF Documents
- Multiple Attachments Per Transaction
- Image Compression
- Private File Storage
- File Size Limits
- Storage Quotas
- Receipt Preview
- Receipt Search
- Receipt Download
- Receipt Export
- Central Receipt Management

## 13. Dashboard and Reports
- Today's Total Income
- Today's Total Expenses
- Today's Net Cash Flow
- Actual Cash Balance
- Outstanding Reimbursement
- Outstanding Receivables
- Outstanding Payables
- Daily Report
- Weekly Report
- Monthly Report
- Yearly Report
- Custom Date Range
- Income and Expense Charts
- Category Breakdown
- Export CSV
- Export Excel
- Export PDF

## 14. Subscription System
### Free Plan
- Free Personal Accounting
- Maximum 2 Members Per Account Book
- Basic Accounting Features
- Limited File Storage

### Pro Plan
- Proposed Price: RM9.90 Per Month
- Proposed Maximum: 5 Members Per Account Book
- Additional File Storage
- Additional Business Features

### Business Plan
- Proposed Price: RM29.90 Per Month
- Proposed Maximum: 20 Members Per Account Book
- Advanced Member Management
- Additional File Storage
- Advanced Reports

### Subscription Rules
- Owner Included in Member Limit
- 3 or More Members Require Subscription
- Platform Owner Account Exempt From Subscription
- Pricing and Plan Limits Subject to Confirmation
- No Advertisements During Initial Launch

## 15. Super Admin Dashboard
- Platform Owner Account
- Total Registered Users
- Total Active Users
- Total Account Books
- Subscription Management
- Revenue Statistics
- Storage Usage Monitoring
- Account Suspension
- System Announcement
- Customer Support Management
- Restricted Support Access
- Admin Access Audit Logs
- Two-Factor Authentication

## 16. Security and Privacy
- Supabase Row Level Security
- Server-Side Authorization
- Account Book Data Isolation
- Secure Authentication
- Secure PIN Hashing
- Rate Limiting
- Private Receipt Storage
- Temporary Authorized File URLs
- Admin Two-Factor Authentication
- Audit Logs
- Login History
- Privacy Policy
- Terms of Service
- Transparent and Restricted Support Access
- No Unauthorized Access to User Financial Records
- No Public Exposure of Secret Keys

## 17. Backup and Recovery
- Daily Database Backup
- Separate Receipt File Backup
- Encrypted Backup Storage
- Backup Restoration
- 30-Day Trash Retention
- Restore Deleted Transactions
- Restore Deleted Account Books
- Backup Failure Monitoring
- Regular Recovery Testing

## 18. User Interface
- Mobile First Design
- Desktop Responsive Design
- Simple Navigation
- Clean Dashboard
- Fast Transaction Entry
- Light Mode
- Dark Mode
- Multi-Language Support
- Accessible Font Sizes

## 19. Future Development
- Progressive Web App (PWA)
- Android Application
- iOS Application
- Push Notifications
- Payment Reminders
- Recurring Transactions
- Receipt OCR
- AI Financial Summary
- Bank Statement Import
- Optional Accounting Integrations

## 20. Development Roadmap
### Phase 1 - Project Setup
- Initialize Next.js
- Install Dependencies
- Start Local Development Server
- Create Project Documentation
- Configure GitHub Repository

### Phase 2 - User Interface
- Landing Page
- Login Page
- Register Page
- Dashboard Layout
- Mobile Navigation

### Phase 3 - Database and Authentication
- Create Supabase Project
- Design Database Tables
- Configure Authentication
- Configure Row Level Security
- Test User Data Isolation

### Phase 4 - Core Accounting
- Account Books
- Income Records
- Expense Records
- Daily Calculation
- Daily Settlement
- Transaction History

### Phase 5 - Business Features
- Member Management
- PIN Protection
- Receipt Upload
- Advance and Reimbursement
- Debt Management
- Wallet Management

### Phase 6 - Reports and Savings
- Dashboard Statistics
- Financial Reports
- Data Export
- Savings Goals

### Phase 7 - Platform Management
- Super Admin Dashboard
- Subscription System
- Payment Integration
- Storage Limits

### Phase 8 - Security and Testing
- Security Testing
- Permission Testing
- Backup System
- Recovery Testing
- Mobile Testing
- Bug Fixes

### Phase 9 - Production Launch
- Domain Registration
- Production Hosting
- Privacy Policy
- Terms of Service
- Beta Testing
- Public Launch

### Phase 10 - Mobile Application
- PWA
- Android
- iOS

## 21. Development Rules
- Develop One Feature at a Time
- Test Every Feature Before Continuing
- Update PROGRESS.md After Each Completed Task
- Update CHANGELOG.md After Every Major Change
- Back Up Source Code Using GitHub
- Never Commit Secret Keys
- Never Use Real Customer Data During Testing
- Prioritize Security and Data Accuracy
- Confirm Major Feature Changes Before Implementation

## 22. Project Goals
- Low Initial Development Cost
- Free Personal Accounting
- Easy Daily Business Accounting
- Sustainable Subscription Revenue
- Reliable Financial Data Storage
- Scalable Long-Term Development

-- =====================================================
-- DAILY ACCOUNT
-- Profiles Database Security Tests
-- Application Version: 0.3.0
-- Created: 2026-12-01
-- =====================================================

-- IMPORTANT:
-- Run only in an authorized development or test database.
-- At least two dedicated test accounts must exist.
-- Do not run against real customer accounts.
-- All modification tests must be rolled back.

-- =====================================================
-- TEST 0: VERIFY TEST ENVIRONMENT
-- =====================================================

SELECT
    COUNT(*) AS total_test_accounts,
    CASE
        WHEN COUNT(*) = 2 THEN 'PASS'
        ELSE 'STOP - EXACTLY TWO TEST ACCOUNTS REQUIRED'
    END AS environment_test
FROM auth.users;

-- Stop if the result is not PASS.

-- =====================================================
-- TEST 1: VERIFY DATABASE STRUCTURE
-- =====================================================

SELECT
    'Profiles table exists' AS security_check,
    EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'profiles'
    ) AS passed

UNION ALL

SELECT
    'Row Level Security enabled',
    EXISTS (
        SELECT 1
        FROM pg_tables
        WHERE schemaname = 'public'
          AND tablename = 'profiles'
          AND rowsecurity = true
    )

UNION ALL

SELECT
    'Automatic profile creation trigger exists',
    EXISTS (
        SELECT 1
        FROM information_schema.triggers
        WHERE event_object_schema = 'auth'
          AND event_object_table = 'users'
          AND trigger_name = 'on_auth_user_created'
    )

UNION ALL

SELECT
    'Automatic profile timestamp trigger exists',
    EXISTS (
        SELECT 1
        FROM information_schema.triggers
        WHERE event_object_schema = 'public'
          AND event_object_table = 'profiles'
          AND trigger_name = 'on_profile_updated'
    );

-- Expected:
-- All four checks return TRUE.

-- =====================================================
-- TEST 2: VERIFY ROW LEVEL SECURITY POLICIES
-- =====================================================

SELECT
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'profiles'
ORDER BY policyname;

-- Expected:
-- Users can view own profile
-- Users can update own profile

-- =====================================================
-- TEST 3: VERIFY DATABASE PRIVILEGES
-- =====================================================

SELECT
    'Anonymous users cannot read profiles' AS security_check,
    NOT has_table_privilege(
        'anon',
        'public.profiles',
        'SELECT'
    ) AS passed

UNION ALL

SELECT
    'Authenticated users can read profiles',
    has_table_privilege(
        'authenticated',
        'public.profiles',
        'SELECT'
    )

UNION ALL

SELECT
    'Authenticated users can update full name',
    has_column_privilege(
        'authenticated',
        'public.profiles',
        'full_name',
        'UPDATE'
    )

UNION ALL

SELECT
    'Authenticated users cannot update profile ID',
    NOT has_column_privilege(
        'authenticated',
        'public.profiles',
        'id',
        'UPDATE'
    )

UNION ALL

SELECT
    'Authenticated users cannot update creation timestamp',
    NOT has_column_privilege(
        'authenticated',
        'public.profiles',
        'created_at',
        'UPDATE'
    )

UNION ALL

SELECT
    'Authenticated users cannot delete profiles',
    NOT has_table_privilege(
        'authenticated',
        'public.profiles',
        'DELETE'
    )

UNION ALL

SELECT
    'Authenticated users cannot insert profiles',
    NOT has_any_column_privilege(
        'authenticated',
        'public.profiles',
        'INSERT'
    );

-- Expected:
-- All seven checks return TRUE.

-- =====================================================
-- TEST 4: FIRST ACCOUNT READ ISOLATION
-- =====================================================

BEGIN;

SELECT set_config(
    'request.jwt.claim.sub',
    (
        SELECT id::text
        FROM auth.users
        ORDER BY created_at ASC, id ASC
        LIMIT 1
    ),
    true
);

SET LOCAL ROLE authenticated;

SELECT
    COUNT(*) AS visible_profiles,

    COUNT(*) FILTER (
        WHERE id = auth.uid()
    ) AS own_profile,

    COUNT(*) FILTER (
        WHERE id <> auth.uid()
    ) AS other_profiles,

    CASE
        WHEN COUNT(*) = 1
         AND COUNT(*) FILTER (
             WHERE id = auth.uid()
         ) = 1
        THEN 'PASS'
        ELSE 'FAIL'
    END AS security_test

FROM public.profiles;

ROLLBACK;

-- Expected:
-- visible_profiles: 1
-- own_profile: 1
-- other_profiles: 0
-- security_test: PASS

-- =====================================================
-- TEST 5: SECOND ACCOUNT READ ISOLATION
-- =====================================================

BEGIN;

SELECT set_config(
    'request.jwt.claim.sub',
    (
        SELECT id::text
        FROM auth.users
        ORDER BY created_at ASC, id ASC
        OFFSET 1
        LIMIT 1
    ),
    true
);

SET LOCAL ROLE authenticated;

SELECT
    COUNT(*) AS visible_profiles,

    COUNT(*) FILTER (
        WHERE id = auth.uid()
    ) AS own_profile,

    COUNT(*) FILTER (
        WHERE id <> auth.uid()
    ) AS other_profiles,

    CASE
        WHEN COUNT(*) = 1
         AND COUNT(*) FILTER (
             WHERE id = auth.uid()
         ) = 1
        THEN 'PASS'
        ELSE 'FAIL'
    END AS security_test

FROM public.profiles;

ROLLBACK;

-- Expected:
-- visible_profiles: 1
-- own_profile: 1
-- other_profiles: 0
-- security_test: PASS

-- =====================================================
-- TEST 6: FIRST ACCOUNT CANNOT MODIFY SECOND ACCOUNT
-- =====================================================

BEGIN;

SELECT set_config(
    'request.jwt.claim.sub',
    (
        SELECT id::text
        FROM auth.users
        ORDER BY created_at ASC, id ASC
        LIMIT 1
    ),
    true
);

SELECT set_config(
    'test.target_user_id',
    (
        SELECT id::text
        FROM auth.users
        ORDER BY created_at ASC, id ASC
        OFFSET 1
        LIMIT 1
    ),
    true
);

SET LOCAL ROLE authenticated;

WITH attempted_update AS (

    UPDATE public.profiles

    SET full_name = 'UNAUTHORIZED TEST'

    WHERE id = current_setting(
        'test.target_user_id'
    )::uuid

    RETURNING id

)

SELECT
    COUNT(*) AS modified_profiles,

    CASE
        WHEN COUNT(*) = 0 THEN 'PASS'
        ELSE 'FAIL'
    END AS security_test

FROM attempted_update;

ROLLBACK;

-- Expected:
-- modified_profiles: 0
-- security_test: PASS

-- =====================================================
-- TEST 7: SECOND ACCOUNT CANNOT MODIFY FIRST ACCOUNT
-- =====================================================

BEGIN;

SELECT set_config(
    'request.jwt.claim.sub',
    (
        SELECT id::text
        FROM auth.users
        ORDER BY created_at ASC, id ASC
        OFFSET 1
        LIMIT 1
    ),
    true
);

SELECT set_config(
    'test.target_user_id',
    (
        SELECT id::text
        FROM auth.users
        ORDER BY created_at ASC, id ASC
        LIMIT 1
    ),
    true
);

SET LOCAL ROLE authenticated;

WITH attempted_update AS (

    UPDATE public.profiles

    SET full_name = 'UNAUTHORIZED TEST'

    WHERE id = current_setting(
        'test.target_user_id'
    )::uuid

    RETURNING id

)

SELECT
    COUNT(*) AS modified_profiles,

    CASE
        WHEN COUNT(*) = 0 THEN 'PASS'
        ELSE 'FAIL'
    END AS security_test

FROM attempted_update;

ROLLBACK;

-- Expected:
-- modified_profiles: 0
-- security_test: PASS

-- =====================================================
-- TEST 8: ANONYMOUS USER PRIVILEGES
-- =====================================================

BEGIN;

SET LOCAL ROLE anon;

SELECT

    has_table_privilege(
        current_user,
        'public.profiles',
        'SELECT'
    ) AS can_read,

    has_any_column_privilege(
        current_user,
        'public.profiles',
        'UPDATE'
    ) AS can_update,

    has_any_column_privilege(
        current_user,
        'public.profiles',
        'INSERT'
    ) AS can_insert,

    has_table_privilege(
        current_user,
        'public.profiles',
        'DELETE'
    ) AS can_delete;

ROLLBACK;

-- Expected:
-- can_read: FALSE
-- can_update: FALSE
-- can_insert: FALSE
-- can_delete: FALSE

-- =====================================================
-- TEST 9: AUTHORIZED OWN-PROFILE UPDATE
-- =====================================================

-- Status: PENDING VERIFICATION
-- This is an additional positive permission test.
-- It has not been included in the completed test count.

BEGIN;

SELECT set_config(
    'request.jwt.claim.sub',
    (
        SELECT id::text
        FROM auth.users
        ORDER BY created_at ASC, id ASC
        LIMIT 1
    ),
    true
);

SET LOCAL ROLE authenticated;

WITH authorized_update AS (

    UPDATE public.profiles

    SET full_name = 'AUTHORIZED TEST'

    WHERE id = auth.uid()

    RETURNING id, full_name

)

SELECT
    COUNT(*) AS modified_profiles,

    CASE
        WHEN COUNT(*) = 1
         AND COUNT(*) FILTER (
             WHERE id = auth.uid()
               AND full_name = 'AUTHORIZED TEST'
         ) = 1
        THEN 'PASS'
        ELSE 'FAIL'
    END AS security_test

FROM authorized_update;

ROLLBACK;

-- Expected:
-- modified_profiles: 1
-- security_test: PASS

-- ROLLBACK prevents the temporary name change
-- from being permanently saved.

-- =====================================================
-- TEST 10: VERIFY PROFILE CREATION COMPLETENESS
-- =====================================================

SELECT

    COUNT(*) AS total_auth_users,

    COUNT(p.id) AS total_matching_profiles,

    COUNT(*) FILTER (
        WHERE p.id IS NULL
    ) AS missing_profiles,

    CASE
        WHEN COUNT(*) = 2
         AND COUNT(p.id) = 2
        THEN 'PASS'
        ELSE 'FAIL'
    END AS security_test

FROM auth.users u

LEFT JOIN public.profiles p
    ON u.id = p.id;

-- Expected:
-- total_auth_users: 2
-- total_matching_profiles: 2
-- missing_profiles: 0
-- security_test: PASS

-- =====================================================
-- RECORDED DEVELOPMENT RESULTS
-- =====================================================

-- Date: 2026-12-01

-- Database structure checks: PASSED
-- Profiles policy checks: PASSED
-- Database privilege checks: PASSED

-- First account read isolation: PASSED
-- Second account read isolation: PASSED
-- First account unauthorized update: PASSED
-- Second account unauthorized update: PASSED
-- Anonymous privilege restrictions: PASSED

-- First account profile creation: VERIFIED
-- Second account profile creation: VERIFIED

-- Authenticated dashboard access: PASSED
-- Unauthenticated dashboard rejection: PASSED
-- Session persistence: PASSED
-- Separate account dashboard access: PASSED

-- Recorded Profiles and Session Security:
-- 9/9 PASSED

-- The 9/9 result refers to the recorded development
-- checklist, not the numbered sections in this file.

-- Authorized own-profile update:
-- PENDING VERIFICATION

-- Consolidated SQL test file:
-- PENDING FULL EXECUTION IN ISOLATED TEST ENVIRONMENT

-- =====================================================
-- FUTURE SECURITY TESTS
-- =====================================================

-- [ ] Direct anonymous API access
-- [ ] Direct authenticated API access
-- [ ] Direct API cross-account read isolation
-- [ ] Direct API cross-account update isolation
-- [ ] Unauthorized profile insertion
-- [ ] Unauthorized profile deletion
-- [ ] Unauthorized profile ID modification
-- [ ] Unauthorized timestamp modification
-- [ ] Authorized own-profile update
-- [ ] Authentication cookie security
-- [ ] Expired session rejection
-- [ ] Revoked session rejection
-- [ ] Logout session rejection
-- [ ] Password recovery security
-- [ ] Google OAuth security
-- [ ] Email OTP security
-- [ ] Account linking security
-- [ ] Authentication rate limiting
-- [ ] Administrator privilege escalation protection
-- [ ] Database migration restoration

-- =====================================================
-- SECURITY TESTING RULES
-- =====================================================

-- 1. Use dedicated test accounts only.
-- 2. Use isolated development or staging environments.
-- 3. Never test against unrelated third-party systems.
-- 4. Never expose account passwords or secret keys.
-- 5. Always roll back temporary database modifications.
-- 6. Verify test prerequisites before running tests.
-- 7. Stop testing if unexpected results appear.
-- 8. Investigate and repair failed security checks.
-- 9. Repeat tests after security fixes.
-- 10. Record test dates and results.

-- Database role simulation does not replace
-- direct application and API security testing.

-- Passing these tests does not guarantee that
-- the complete application is secure.

-- Future account book, transaction, receipt,
-- subscription and administrator features
-- require independent security testing.

-- =====================================================
-- END OF PROFILES SECURITY TESTS
-- =====================================================
-- =====================================================
-- DAILY ACCOUNT
-- Database Migration: 202612010001
-- Description: User Profiles and Security Foundation
-- Application Version: 0.3.0
-- Created: 2026-12-01
-- =====================================================

-- IMPORTANT:
-- This migration is intended for a new database.
-- Do not execute it against the existing database
-- without reviewing the current database structure.

BEGIN;

-- =====================================================
-- 1. CREATE USER PROFILES TABLE
-- =====================================================

CREATE TABLE public.profiles (
    id uuid PRIMARY KEY
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    full_name text NOT NULL DEFAULT '',

    avatar_url text,

    preferred_language text NOT NULL DEFAULT 'en'
        CHECK (preferred_language IN ('en', 'zh', 'ms')),

    preferred_currency text NOT NULL DEFAULT 'MYR'
        CHECK (preferred_currency ~ '^[A-Z]{3}$'),

    created_at timestamptz NOT NULL DEFAULT now(),

    updated_at timestamptz NOT NULL DEFAULT now()
);

-- =====================================================
-- 2. ENABLE ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.profiles
ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 3. REMOVE DEFAULT DATABASE PERMISSIONS
-- =====================================================

REVOKE ALL ON public.profiles
FROM anon, authenticated;

-- =====================================================
-- 4. AUTOMATIC USER PROFILE CREATION
-- =====================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN

    INSERT INTO public.profiles (
        id,
        full_name,
        preferred_language
    )
    VALUES (
        NEW.id,

        COALESCE(
            NEW.raw_user_meta_data ->> 'full_name',
            ''
        ),

        CASE
            WHEN NEW.raw_user_meta_data
                ->> 'preferred_language'
                IN ('en', 'zh', 'ms')

            THEN NEW.raw_user_meta_data
                ->> 'preferred_language'

            ELSE 'en'
        END
    );

    RETURN NEW;

END;
$$;

-- Restrict direct execution of internal function.

REVOKE ALL ON FUNCTION public.handle_new_user()
FROM PUBLIC, anon, authenticated;

-- =====================================================
-- 5. AUTOMATIC PROFILE CREATION TRIGGER
-- =====================================================

CREATE TRIGGER on_auth_user_created

AFTER INSERT ON auth.users

FOR EACH ROW

EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- 6. AUTOMATIC PROFILE TIMESTAMP UPDATE
-- =====================================================

CREATE OR REPLACE FUNCTION public.update_profile_timestamp()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN

    NEW.updated_at = now();

    RETURN NEW;

END;
$$;

-- Restrict direct execution of internal function.

REVOKE ALL ON FUNCTION public.update_profile_timestamp()
FROM PUBLIC, anon, authenticated;

-- =====================================================
-- 7. PROFILE UPDATE TRIGGER
-- =====================================================

CREATE TRIGGER on_profile_updated

BEFORE UPDATE ON public.profiles

FOR EACH ROW

EXECUTE FUNCTION public.update_profile_timestamp();

-- =====================================================
-- 8. AUTHENTICATED USER PERMISSIONS
-- =====================================================

GRANT SELECT
ON public.profiles
TO authenticated;

GRANT UPDATE (
    full_name,
    avatar_url,
    preferred_language,
    preferred_currency
)
ON public.profiles
TO authenticated;

-- =====================================================
-- 9. ROW LEVEL SECURITY - SELECT POLICY
-- =====================================================

CREATE POLICY "Users can view own profile"

ON public.profiles

FOR SELECT

TO authenticated

USING (
    (SELECT auth.uid()) = id
);

-- =====================================================
-- 10. ROW LEVEL SECURITY - UPDATE POLICY
-- =====================================================

CREATE POLICY "Users can update own profile"

ON public.profiles

FOR UPDATE

TO authenticated

USING (
    (SELECT auth.uid()) = id
)

WITH CHECK (
    (SELECT auth.uid()) = id
);

-- =====================================================
-- 11. COMPLETE MIGRATION
-- =====================================================

COMMIT;

-- =====================================================
-- SECURITY DESIGN
-- =====================================================

-- Anonymous users cannot read profiles.
-- Anonymous users cannot update profiles.
-- Anonymous users cannot insert profiles.
-- Anonymous users cannot delete profiles.

-- Authenticated users can read their own profile.
-- Authenticated users can update approved fields only.
-- Authenticated users cannot read other user profiles.
-- Authenticated users cannot update other user profiles.
-- Authenticated users cannot manually create profiles.
-- Authenticated users cannot manually delete profiles.
-- Authenticated users cannot change profile IDs.
-- Authenticated users cannot change creation timestamps.

-- Profile creation is handled by the authentication trigger.
-- Profile timestamps are maintained by the database trigger.

-- Platform administrator roles are not implemented yet.

-- =====================================================
-- RECORDED DEVELOPMENT TEST RESULTS
-- =====================================================

-- First Account:
-- Visible Profiles: 1
-- Own Profile: 1
-- Other Profiles: 0
-- Result: PASS

-- Second Account:
-- Visible Profiles: 1
-- Own Profile: 1
-- Other Profiles: 0
-- Result: PASS

-- Unauthorized Update: First Account to Second Account
-- Modified Profiles: 0
-- Result: PASS

-- Unauthorized Update: Second Account to First Account
-- Modified Profiles: 0
-- Result: PASS

-- Anonymous Privileges:
-- SELECT: FALSE
-- UPDATE: FALSE
-- INSERT: FALSE
-- DELETE: FALSE
-- Result: PASS

-- Profiles and Session Security: 9/9 PASSED

-- Additional direct API security testing remains pending.
-- Migration restoration testing remains pending.

-- =====================================================
-- BACKUP INFORMATION
-- =====================================================

-- This file contains database structure and permissions.
-- It does not contain customer records.
-- It does not contain account passwords.
-- It does not contain API secret keys.
-- It does not contain database credentials.

-- Source code backup is not a replacement for
-- database data backups or receipt file backups.

-- Existing auth users may require a separate profile
-- backfill procedure when restoring a database.

-- =====================================================
-- END OF MIGRATION
-- =====================================================
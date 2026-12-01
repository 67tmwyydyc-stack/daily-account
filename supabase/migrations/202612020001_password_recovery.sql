-- ============================================================
-- DAILY ACCOUNT
-- Password Recovery Security Migration
-- Date: 2026-12-02
-- Feature: STEP 7.12
-- ============================================================

BEGIN;

-- ============================================================
-- 01. Private Schema
-- ============================================================

CREATE SCHEMA IF NOT EXISTS private;


-- ============================================================
-- 02. Password Recovery Consumption Table
-- ============================================================

CREATE TABLE private.password_recovery_consumptions (
    nonce_hash text PRIMARY KEY,

    user_id uuid NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    session_id uuid NOT NULL,

    consumed_at timestamptz NOT NULL
        DEFAULT now(),

    expires_at timestamptz NOT NULL,

    CONSTRAINT valid_nonce_hash
        CHECK (
            nonce_hash ~ '^[a-f0-9]{64}$'
        ),

    CONSTRAINT valid_recovery_expiry
        CHECK (
            expires_at > consumed_at
        )
);


-- ============================================================
-- 03. Row Level Security
-- ============================================================

ALTER TABLE private.password_recovery_consumptions
ENABLE ROW LEVEL SECURITY;


-- ============================================================
-- 04. Restrict Direct Table Access
-- ============================================================

REVOKE ALL
ON TABLE private.password_recovery_consumptions
FROM PUBLIC, anon, authenticated;


-- ============================================================
-- 05. Database Indexes
-- ============================================================

CREATE INDEX password_recovery_expiry_idx
ON private.password_recovery_consumptions (
    expires_at
);

CREATE INDEX password_recovery_user_idx
ON private.password_recovery_consumptions (
    user_id
);


-- ============================================================
-- 06. Atomic One-Time Recovery Authorization
-- ============================================================

CREATE OR REPLACE FUNCTION
public.consume_password_recovery(
    p_nonce_hash text,
    p_user_id uuid,
    p_session_id uuid,
    p_expires_at timestamptz
)

RETURNS boolean

LANGUAGE plpgsql

SECURITY DEFINER

SET search_path = ''

AS $$

BEGIN

    -- Validate required authorization fields

    IF
        p_nonce_hash IS NULL
        OR p_nonce_hash !~ '^[a-f0-9]{64}$'
        OR p_user_id IS NULL
        OR p_session_id IS NULL
        OR p_expires_at IS NULL
    THEN
        RETURN false;
    END IF;


    -- Reject expired or excessively long authorizations

    IF
        p_expires_at <= now()
        OR p_expires_at > now() + interval '10 minutes'
    THEN
        RETURN false;
    END IF;


    -- Atomically consume the authorization
    -- Duplicate nonce hashes are rejected

    INSERT INTO private.password_recovery_consumptions (
        nonce_hash,
        user_id,
        session_id,
        expires_at
    )

    VALUES (
        p_nonce_hash,
        p_user_id,
        p_session_id,
        p_expires_at
    )

    ON CONFLICT (nonce_hash)
    DO NOTHING;


    -- TRUE: authorization consumed successfully
    -- FALSE: authorization already consumed

    RETURN FOUND;

END;

$$;


-- ============================================================
-- 07. Restrict Recovery Function Permissions
-- ============================================================

REVOKE ALL
ON FUNCTION public.consume_password_recovery(
    text,
    uuid,
    uuid,
    timestamptz
)
FROM PUBLIC, anon, authenticated;


GRANT EXECUTE
ON FUNCTION public.consume_password_recovery(
    text,
    uuid,
    uuid,
    timestamptz
)
TO service_role;


-- ============================================================
-- 08. Enable Scheduled Database Tasks
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pg_cron;


-- ============================================================
-- 09. Automatic Expired Authorization Cleanup
-- ============================================================

-- Schedule:
-- Daily at 19:00 UTC
-- Daily at 03:00 Malaysia Time, when cron timezone is UTC/GMT
--
-- Retention:
-- Keep consumed authorization records for seven days
-- after expiration.
--
-- This task does not delete user accounts,
-- financial records, receipts or other security logs.

SELECT cron.schedule(
    'daily-account-recovery-cleanup',

    '0 19 * * *',

    $$
        DELETE FROM private.password_recovery_consumptions
        WHERE expires_at < NOW() - INTERVAL '7 days';
    $$
);


COMMIT;


-- ============================================================
-- END OF PASSWORD RECOVERY MIGRATION
-- ============================================================
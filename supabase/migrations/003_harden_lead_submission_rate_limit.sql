BEGIN;

LOCK TABLE private.lead_submission_rate_limits IN ACCESS EXCLUSIVE MODE;

DELETE FROM private.lead_submission_rate_limits
WHERE window_started_at <= pg_catalog.clock_timestamp() - interval '10 minutes';

DO $preflight$
DECLARE
    active_fingerprint_count bigint;
BEGIN
    SELECT count(*)
    INTO active_fingerprint_count
    FROM private.lead_submission_rate_limits;

    IF active_fingerprint_count > 10000 THEN
        RAISE EXCEPTION
            'Rate-limit hardening requires no more than 10000 active fingerprints; retry after active windows expire';
    END IF;
END;
$preflight$;

ALTER TABLE private.lead_submission_rate_limits OWNER TO postgres;

REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE private.lead_submission_rate_limits
    FROM PUBLIC, anon, authenticated, service_role;

DROP INDEX IF EXISTS private.lead_submission_rate_limits_updated_at_idx;
CREATE INDEX lead_submission_rate_limits_window_started_at_idx
    ON private.lead_submission_rate_limits (window_started_at);

CREATE OR REPLACE FUNCTION public.consume_lead_submission_rate_limit(p_fingerprint text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_now timestamptz;
    active_fingerprint_count bigint;
    current_count integer;
BEGIN
    IF p_fingerprint IS NULL OR p_fingerprint !~ '^[0-9a-f]{64}$' THEN
        RETURN false;
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(20261201, 3);
    v_now := pg_catalog.clock_timestamp();

    DELETE FROM private.lead_submission_rate_limits AS expired
    WHERE expired.fingerprint IN (
        SELECT candidate.fingerprint
        FROM private.lead_submission_rate_limits AS candidate
        WHERE candidate.window_started_at <= v_now - interval '10 minutes'
        ORDER BY candidate.window_started_at
        LIMIT 100
    );

    IF NOT EXISTS (
        SELECT 1
        FROM private.lead_submission_rate_limits
        WHERE fingerprint = p_fingerprint
    ) THEN
        SELECT count(*)
        INTO active_fingerprint_count
        FROM private.lead_submission_rate_limits;

        IF active_fingerprint_count >= 10000 THEN
            RETURN false;
        END IF;
    END IF;

    INSERT INTO private.lead_submission_rate_limits AS current_limit (
        fingerprint,
        window_started_at,
        submission_count,
        updated_at
    )
    VALUES (p_fingerprint, v_now, 1, v_now)
    ON CONFLICT (fingerprint) DO UPDATE
    SET window_started_at = CASE
            WHEN current_limit.window_started_at <= v_now - interval '10 minutes'
                THEN v_now
            ELSE current_limit.window_started_at
        END,
        submission_count = CASE
            WHEN current_limit.window_started_at <= v_now - interval '10 minutes'
                THEN 1
            ELSE LEAST(current_limit.submission_count + 1, 6)
        END,
        updated_at = v_now
    RETURNING submission_count INTO current_count;

    RETURN current_count <= 5;
END;
$function$;

ALTER FUNCTION public.consume_lead_submission_rate_limit(text) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.consume_lead_submission_rate_limit(text)
    FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.consume_lead_submission_rate_limit(text)
    TO service_role;

COMMIT;

BEGIN;

CREATE TABLE private.lead_submission_rate_limits (
    fingerprint text PRIMARY KEY
        CHECK (fingerprint ~ '^[0-9a-f]{64}$'),
    window_started_at timestamptz NOT NULL,
    submission_count integer NOT NULL CHECK (submission_count BETWEEN 1 AND 6),
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE private.lead_submission_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.lead_submission_rate_limits
    FROM PUBLIC, anon, authenticated, service_role;

CREATE INDEX lead_submission_rate_limits_updated_at_idx
    ON private.lead_submission_rate_limits (updated_at);

CREATE OR REPLACE FUNCTION public.consume_lead_submission_rate_limit(p_fingerprint text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_now timestamptz := pg_catalog.clock_timestamp();
    current_count integer;
BEGIN
    IF p_fingerprint IS NULL OR p_fingerprint !~ '^[0-9a-f]{64}$' THEN
        RETURN false;
    END IF;

    DELETE FROM private.lead_submission_rate_limits AS stale
    WHERE stale.fingerprint IN (
        SELECT candidate.fingerprint
        FROM private.lead_submission_rate_limits AS candidate
        WHERE candidate.updated_at < v_now - interval '24 hours'
        ORDER BY candidate.updated_at
        LIMIT 100
    );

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

REVOKE ALL ON FUNCTION public.consume_lead_submission_rate_limit(text)
    FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.consume_lead_submission_rate_limit(text) TO service_role;

DROP POLICY IF EXISTS leads_public_insert ON public.leads;
REVOKE INSERT ON TABLE public.leads FROM PUBLIC, anon, authenticated;
REVOKE INSERT (name, email, phone, preferred_contact, project_type, budget, message)
    ON public.leads FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.leads FROM service_role;
GRANT INSERT (name, email, phone, preferred_contact, project_type, budget, message)
    ON public.leads TO service_role;

COMMIT;

BEGIN;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE TABLE public.leads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT now(),
    name text NOT NULL,
    email text,
    phone text,
    preferred_contact text NOT NULL
        CHECK (preferred_contact IN ('email', 'whatsapp', 'phone')),
    project_type text,
    budget text,
    message text NOT NULL,
    status text NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'archived')),
    admin_notes text,
    CONSTRAINT leads_name_not_blank CHECK (name ~ '[^[:space:]]'),
    CONSTRAINT leads_message_not_blank CHECK (message ~ '[^[:space:]]'),
    CONSTRAINT leads_email_valid CHECK (
        email IS NULL OR (
            email = btrim(email)
            AND email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
        )
    ),
    CONSTRAINT leads_phone_valid CHECK (
        phone IS NULL OR (
            phone = btrim(phone)
            AND phone ~ '^[+0-9(). -]+$'
            AND length(regexp_replace(phone, '[^0-9]', '', 'g')) BETWEEN 7 AND 15
        )
    ),
    CONSTRAINT leads_preferred_contact_present CHECK (
        (preferred_contact = 'email' AND email IS NOT NULL)
        OR (preferred_contact IN ('whatsapp', 'phone') AND phone IS NOT NULL)
    )
);

CREATE INDEX leads_created_at_idx
    ON public.leads (created_at DESC);

CREATE INDEX leads_status_created_at_idx
    ON public.leads (status, created_at DESC);

CREATE TABLE private.admin_users (
    user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE
);

ALTER TABLE private.admin_users ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE private.admin_users FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_portfolio_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM private.admin_users
        WHERE user_id = (SELECT auth.uid())
    );
$$;
REVOKE ALL ON FUNCTION public.is_portfolio_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_portfolio_admin() TO authenticated;

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.leads FROM PUBLIC, anon, authenticated;
GRANT INSERT (name, email, phone, preferred_contact, project_type, budget, message)
    ON public.leads TO anon;
GRANT SELECT ON public.leads TO authenticated;
GRANT UPDATE (status, admin_notes) ON public.leads TO authenticated;

CREATE POLICY leads_public_insert
    ON public.leads
    FOR INSERT
    TO anon
    WITH CHECK (
        (preferred_contact = 'email' AND email IS NOT NULL)
        OR (preferred_contact IN ('whatsapp', 'phone') AND phone IS NOT NULL)
    );

CREATE POLICY leads_admin_select
    ON public.leads
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_portfolio_admin()));

CREATE POLICY leads_admin_update
    ON public.leads
    FOR UPDATE
    TO authenticated
    USING ((SELECT public.is_portfolio_admin()))
    WITH CHECK ((SELECT public.is_portfolio_admin()));

COMMIT;

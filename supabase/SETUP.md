# Supabase setup

## Project and database

1. Create a project in the [Supabase Dashboard](https://supabase.com/dashboard). Use a strong database password and store it in a password manager.
2. Keep the project URL and publishable key for frontend configuration. Never put a `service_role` key or secret key in a `VITE_` variable, frontend file, or committed file.
3. Keep `private` out of **Project Settings → API → Exposed schemas**. The SQL grants deny access to `PUBLIC`, `anon`, and `authenticated`, but the migration cannot change this Dashboard setting.
4. In the SQL Editor, run `supabase/migrations/001_create_leads.sql` on a fresh project. If it has already been applied, do not run it again.
5. Run `supabase/migrations/002_submit_leads_via_edge_function.sql`. This creates the server-side rate-limit storage and RPC, removes the public insert policy, and revokes direct `INSERT` access. Apply it before enabling the new frontend.
6. Run `supabase/migrations/003_harden_lead_submission_rate_limit.sql` after migration 002 as the project database owner (`postgres`). It briefly locks the rate-limit table, removes only expired windows, applies a 10,000-active-fingerprint cap, and makes the RPC's owner and grants explicit. If it aborts because more than 10,000 active windows remain, the transaction rolls back; wait for those windows to expire, then retry. Do not manually remove active rate-limit rows.

## Configure the initial administrator

1. Create your own account through the Dashboard's **Authentication → Users** controls. Do not add a public admin-registration flow. Disable public sign-ups if the project does not need public user accounts.
2. Use a unique password and enable MFA for the administrator account.
3. Copy that account's user UUID from the Users page.
4. In the SQL Editor, run the following as the project owner, replacing the placeholder with the verified UUID:

   ```sql
   INSERT INTO private.admin_users (user_id)
   VALUES ('<AUTH_USER_UUID>');
   ```

Only UUIDs explicitly inserted into this private allowlist can use the authenticated dashboard policies. Remove a row to revoke that administrator's access.

## Configure and deploy `submit-lead`

The function is public (`verify_jwt = false`) so unauthenticated visitors can call it. Its CORS origin allowlist and request rate limiter are additional controls, not user authentication. See Supabase's [Edge Function secrets](https://supabase.com/docs/guides/functions/secrets) and [deployment](https://supabase.com/docs/guides/functions/deploy) guides.

1. In the Supabase Dashboard, open the project, select **Edge Functions** in the project navigation, then open **Secrets** / **Manage secrets**.
2. Select **Add new secrets**. Add `ALLOWED_ORIGINS` with the exact web origins that may call the function, comma-separated. For example, use `http://localhost:5173` for Vite development and replace `https://your-production-origin.example` with the real production origin. Enter origins only: no path or trailing slash.
3. Generate a random secret of at least 32 bytes and add it as `RATE_LIMIT_HASH_SECRET`. On Windows PowerShell, generate one with:

   ```powershell
   $bytes = New-Object byte[] 32
   $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
   $rng.GetBytes($bytes)
   [Convert]::ToBase64String($bytes)
   $rng.Dispose()
   ```

   Paste the generated value into the Dashboard secret, add it with **Add another**, then click **Save**. Do not commit this value or put it in a `VITE_` variable.
4. Supabase injects `SUPABASE_URL` and `SUPABASE_SECRET_KEYS` into Edge Functions; the function uses the `default` secret key from that JSON mapping. It also supports the legacy `SUPABASE_SERVICE_ROLE_KEY` variable. These `SUPABASE_` names are reserved and should not be added as custom Dashboard secrets. The service key is used only server-side for the rate-limit RPC and lead insert; never copy it into the portfolio frontend.
5. Install the Supabase CLI if needed, authenticate, link this local project to the existing Supabase project, then deploy:

   ```text
   supabase login
   supabase link --project-ref <PROJECT_REF>
   supabase functions deploy submit-lead
   ```

   The deploy command reads `verify_jwt = false` from `supabase/config.toml`. Do not replace `<PROJECT_REF>` with a URL; use the project reference shown in the Dashboard.
6. Configure the frontend build environment with only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Locally, use the ignored `.env.local`; in the hosting provider, add the same two public values as build variables. Never add the service-role/secret key to frontend environment variables.
7. Deploy the frontend only after migrations 002 and 003 and the Edge Function are deployed. The function URL is derived from the project URL as `/functions/v1/submit-lead`; no function has been deployed by this repository change.

## Security behavior and limits

- Anonymous clients cannot insert directly into `public.leads`; form submissions go through the public Edge Function. It accepts only the seven inquiry fields, validates and normalizes them, and inserts no `status` or `admin_notes`.
- The function applies a database-backed limit of five POST attempts per IP fingerprint per ten-minute window. The RPC serializes its storage-capacity check and counter update with a transaction-scoped advisory lock. It deletes at most 100 expired windows per call, never active windows, and caps the table at 10,000 fingerprints. Once full, new fingerprints fail closed; existing fingerprints continue to use their current counters. This serialization reduces throughput, and reaching capacity can temporarily reject new visitors with HTTP 429.
- The RPC is owned by `postgres`; among application roles, only `service_role` has EXECUTE, and `service_role` has no direct access to the private rate-limit table/schema. The migration does not change the existing admin SELECT/UPDATE policies or restore public INSERT access.
- The function uses only `cf-connecting-ip` and ignores `x-forwarded-for`; missing or malformed IP values fail closed. IP addresses are HMAC-hashed with `RATE_LIMIT_HASH_SECRET`. Supabase documents this header as platform-set; see [request IP guidance](https://supabase.com/docs/guides/api/query-plans) and the [gateway request-header reference](https://supabase.com/docs/guides/observability/log-field-reference). This documentation is not proof of spoof resistance for the deployed project: verify header provenance with a separate live Supabase ingress test before relying on it. For self-hosted or custom-proxy deployments, the proxy must overwrite or strip client-supplied values.
- This is basic rate limiting, not robust abuse prevention. Limits are shared by users behind the same IP, and distributed traffic can evade per-IP limits. CORS is not authentication. Add managed gateway protections and/or CAPTCHA if abuse warrants it.
- RLS still denies anonymous reads, updates, and deletes. Allowlisted administrators can read leads and update only status and admin notes. Keep `private` excluded from API exposed schemas.
- Database and input validation checks formats, not ownership or deliverability of contact details. Administrators and privileged service-role code remain trusted.

The migration/function/frontend changes are source files only. They do not deploy the Edge Function, apply migrations to the project, configure Dashboard secrets, or prove that a live submission succeeds.

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

const missingVariables = [
  !supabaseUrl && 'VITE_SUPABASE_URL',
  !supabasePublishableKey && 'VITE_SUPABASE_PUBLISHABLE_KEY',
].filter(Boolean);

if (missingVariables.length > 0) {
  throw new Error(
    `[Supabase] Missing ${missingVariables.join(', ')}. Add them to .env.local; see .env.example.`,
  );
}

if (
  supabaseUrl === 'https://your-project-id.supabase.co'
  || supabasePublishableKey === 'your-supabase-publishable-key'
) {
  throw new Error('[Supabase] Replace the example values in .env.local with your project configuration.');
}

let parsedUrl;

try {
  parsedUrl = new URL(supabaseUrl);
} catch {
  throw new Error('[Supabase] VITE_SUPABASE_URL must be a valid absolute URL.');
}

if (
  !['http:', 'https:'].includes(parsedUrl.protocol)
  || !parsedUrl.hostname
  || parsedUrl.username
  || parsedUrl.password
) {
  throw new Error('[Supabase] VITE_SUPABASE_URL must use HTTP(S) and must not contain credentials.');
}

function isServiceRoleKey(key) {
  if (/^sb_secret_/i.test(key)) {
    return true;
  }

  const [header, payload, signature, ...extraSegments] = key.split('.');

  if (!header || !payload || !signature || extraSegments.length > 0) {
    return false;
  }

  try {
    const base64Payload = payload.replace(/-/g, '+').replace(/_/g, '/');
    const paddedPayload = base64Payload.padEnd(
      base64Payload.length + ((4 - (base64Payload.length % 4)) % 4),
      '=',
    );

    return JSON.parse(atob(paddedPayload)).role === 'service_role';
  } catch {
    return false;
  }
}

if (isServiceRoleKey(supabasePublishableKey)) {
  throw new Error(
    '[Supabase] VITE_SUPABASE_PUBLISHABLE_KEY contains a secret/service-role key. Use a publishable key only.',
  );
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey);

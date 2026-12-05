
import { createClient } from "npm:@supabase/supabase-js@2";

const MAX_BODY_BYTES = 16_384;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_PHONE_LENGTH = 32;
const MAX_PROJECT_TYPE_LENGTH = 120;
const MAX_BUDGET_LENGTH = 120;
const MAX_MESSAGE_LENGTH = 5_000;

const allowedFields = new Set([
  "name",
  "email",
  "phone",
  "preferred_contact",
  "project_type",
  "budget",
  "message",
]);

const preferredContactMethods = new Set([
  "email",
  "whatsapp",
  "phone",
]);

const projectTypes = new Set([
  "Business website",
  "E-commerce",
  "Web application / dashboard",
  "Website redesign",
  "API / backend integration",
  "Other / unsure",
]);

const budgets = new Set([
  "Prefer not to say",
  "Under $500",
  "$500 – $1,500",
  "$1,500 – $3,500",
  "$3,500+",
  "Let’s discuss scope first",
]);

const encoder = new TextEncoder();

let serviceClient: ReturnType<typeof createClient> | undefined;

type ServiceClientDiagnostics = {
  supabaseUrlPresent: boolean;
  secretKeysPresent: boolean;
  secretKeysJsonValid: boolean;
  defaultKeyPresent: boolean;
  legacyKeyPresent: boolean;
};

type ServiceClientResult = {
  client: ReturnType<typeof createClient> | null;
  diagnostics: ServiceClientDiagnostics;
};

type NormalizedText = {
  valid: boolean;
  value: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object"
    && value !== null
    && !Array.isArray(value);
}

function normalizeText(
  value: unknown,
  maxLength: number,
  minLength = 0,
): NormalizedText {
  if (typeof value !== "string") {
    return { valid: false, value: null };
  }

  const normalized = value
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/\u0000/g, "")
    .trim();

  if (
    normalized.length < minLength
    || normalized.length > maxLength
  ) {
    return { valid: false, value: null };
  }

  return {
    valid: true,
    value: normalized.length > 0 ? normalized : null,
  };
}

function normalizeOptionalText(
  value: unknown,
  maxLength: number,
): NormalizedText {
  if (value === undefined || value === null) {
    return { valid: true, value: null };
  }

  return normalizeText(value, maxLength);
}

function isPreferredContact(
  value: string,
): value is "email" | "whatsapp" | "phone" {
  return preferredContactMethods.has(value);
}

// Validate IPv4 and IPv6 without importing Node.js modules.
function isValidIp(value: string): boolean {
  const ipv4Parts = value.split(".");

  if (ipv4Parts.length === 4) {
    return ipv4Parts.every((part) => {
      if (!/^\d{1,3}$/.test(part)) {
        return false;
      }

      const number = Number(part);
      return number >= 0 && number <= 255;
    });
  }

  if (!value.includes(":")) {
    return false;
  }

  try {
    const parsed = new URL(`http://[${value}]/`);
    return parsed.hostname.startsWith("[")
      && parsed.hostname.endsWith("]");
  } catch {
    return false;
  }
}

function getAllowedOrigin(origin: string | null): string | null {
  if (!origin) {
    return null;
  }

  const configuredOrigins = Deno.env.get("ALLOWED_ORIGINS")
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean) ?? [];

  return configuredOrigins.includes(origin) ? origin : null;
}

function response(
  status: number,
  payload: Record<string, unknown>,
  origin: string | null,
): Response {
  const headers = new Headers({
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin",
  });

  if (origin) {
    headers.set("Access-Control-Allow-Origin", origin);
  }

  return new Response(JSON.stringify(payload), {
    status,
    headers,
  });
}

function failure(
  status: number,
  code: string,
  message: string,
  origin: string | null,
): Response {
  return response(
    status,
    {
      success: false,
      error: { code, message },
    },
    origin,
  );
}

type BoundedBodyResult =
  | { status: "ok"; text: string }
  | { status: "too_large" }
  | { status: "invalid" };

async function cancelOversizedBody(
  body: ReadableStream<Uint8Array>,
  reader?: ReadableStreamDefaultReader<Uint8Array>,
): Promise<void> {
  try {
    if (reader) {
      await reader.cancel();
    } else {
      await body.cancel();
    }
  } catch {
    console.warn(
      "[submit-lead] Request stream cancellation failed.",
    );
  }
}

async function readBoundedBody(
  request: Request,
): Promise<BoundedBodyResult> {
  const body = request.body;

  if (!body) {
    return { status: "invalid" };
  }

  const declaredLength = Number(
    request.headers.get("content-length"),
  );

  if (
    Number.isFinite(declaredLength)
    && declaredLength > MAX_BODY_BYTES
  ) {
    await cancelOversizedBody(body);
    return { status: "too_large" };
  }

  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      let chunk: ReadableStreamReadResult<Uint8Array>;

      try {
        chunk = await reader.read();
      } catch {
        return { status: "invalid" };
      }

      if (chunk.done) {
        break;
      }

      if (!chunk.value) {
        return { status: "invalid" };
      }

      totalBytes += chunk.value.byteLength;

      if (totalBytes > MAX_BODY_BYTES) {
        await cancelOversizedBody(body, reader);
        return { status: "too_large" };
      }

      chunks.push(chunk.value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return {
      status: "ok",
      text: new TextDecoder("utf-8", {
        fatal: true,
      }).decode(bytes),
    };
  } catch {
    return { status: "invalid" };
  }
}

function getClientIp(request: Request): string | null {
  const clientIp = request.headers
    .get("cf-connecting-ip")
    ?.trim();

  if (!clientIp || !isValidIp(clientIp)) {
    return null;
  }

  return clientIp;
}

async function hashClientIp(
  ip: string,
  secret: string,
): Promise<string> {
  const hmacKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );

  const digest = await crypto.subtle.sign(
    "HMAC",
    hmacKey,
    encoder.encode(ip),
  );

  return Array.from(
    new Uint8Array(digest),
    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");
}

function getServiceClient(): ServiceClientResult {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");

  let serviceRoleKey = Deno.env.get(
    "SUPABASE_SERVICE_ROLE_KEY",
  );

  const secretKeysJson = Deno.env.get(
    "SUPABASE_SECRET_KEYS",
  );

  const diagnostics: ServiceClientDiagnostics = {
    supabaseUrlPresent: Boolean(supabaseUrl),
    secretKeysPresent: Boolean(secretKeysJson),
    secretKeysJsonValid: false,
    defaultKeyPresent: false,
    legacyKeyPresent: Boolean(serviceRoleKey),
  };

  if (secretKeysJson) {
    try {
      const secretKeys: unknown = JSON.parse(secretKeysJson);

      if (isRecord(secretKeys)) {
        diagnostics.secretKeysJsonValid = true;

        if (typeof secretKeys.default === "string") {
          diagnostics.defaultKeyPresent =
            secretKeys.default.length > 0;

          serviceRoleKey = secretKeys.default;
        }
      }
    } catch {
      return {
        client: null,
        diagnostics,
      };
    }
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return {
      client: null,
      diagnostics,
    };
  }

  serviceClient ??= createClient(
    supabaseUrl,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    },
  );

  return {
    client: serviceClient,
    diagnostics,
  };
}

function normalizeSubmission(
  value: unknown,
):
  | {
    valid: true;
    lead: {
      name: string;
      email: string | null;
      phone: string | null;
      preferred_contact: "email" | "whatsapp" | "phone";
      project_type: string | null;
      budget: string | null;
      message: string;
    };
  }
  | { valid: false } {
  if (
    !isRecord(value)
    || Object.keys(value).some(
      (key) => !allowedFields.has(key),
    )
  ) {
    return { valid: false };
  }

  const name = normalizeText(
    value.name,
    MAX_NAME_LENGTH,
    1,
  );

  const message = normalizeText(
    value.message,
    MAX_MESSAGE_LENGTH,
    12,
  );

  const email = normalizeOptionalText(
    value.email,
    MAX_EMAIL_LENGTH,
  );

  const phone = normalizeOptionalText(
    value.phone,
    MAX_PHONE_LENGTH,
  );

  const projectType = normalizeOptionalText(
    value.project_type,
    MAX_PROJECT_TYPE_LENGTH,
  );

  const budget = normalizeOptionalText(
    value.budget,
    MAX_BUDGET_LENGTH,
  );

  const preferredContact =
    typeof value.preferred_contact === "string"
      ? value.preferred_contact.trim().toLowerCase()
      : "";

  const phoneDigitCount =
    phone.value?.replace(/[^0-9]/g, "").length ?? 0;

  if (
    !name.valid
    || !name.value
    || !message.valid
    || !message.value
    || !email.valid
    || !phone.valid
    || !projectType.valid
    || !budget.valid
    || !isPreferredContact(preferredContact)
  ) {
    return { valid: false };
  }

  if (
    email.value
    && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email.value)
  ) {
    return { valid: false };
  }

  if (
    phone.value
    && (
      !/^[+0-9(). -]+$/.test(phone.value)
      || phoneDigitCount < 7
      || phoneDigitCount > 15
    )
  ) {
    return { valid: false };
  }

  if (
    (projectType.value && !projectTypes.has(projectType.value))
    || (budget.value && !budgets.has(budget.value))
  ) {
    return { valid: false };
  }

  if (
    (preferredContact === "email" && !email.value)
    || (preferredContact !== "email" && !phone.value)
  ) {
    return { valid: false };
  }

  return {
    valid: true,
    lead: {
      name: name.value,
      email: email.value,
      phone: phone.value,
      preferred_contact: preferredContact,
      project_type: projectType.value,
      budget: budget.value,
      message: message.value,
    },
  };
}

Deno.serve(async (request) => {
  const origin = getAllowedOrigin(
    request.headers.get("origin"),
  );

  // Handle CORS preflight requests.
  if (request.method === "OPTIONS") {
    if (!origin) {
      return new Response(null, {
        status: 403,
      });
    }

    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Headers":
          "authorization, x-client-info, apikey, content-type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin",
      },
    });
  }

  if (request.method !== "POST") {
    return failure(
      405,
      "method_not_allowed",
      "Use POST to submit an inquiry.",
      origin,
    );
  }

  if (!origin) {
    return failure(
      403,
      "origin_not_allowed",
      "This origin is not allowed to submit inquiries.",
      null,
    );
  }

  const rateLimitSecret = Deno.env.get(
    "RATE_LIMIT_HASH_SECRET",
  );

  const clientIp = getClientIp(request);

  const rateLimitSecretPresent = Boolean(rateLimitSecret);

  const rateLimitSecretLengthValid =
    typeof rateLimitSecret === "string"
    && encoder.encode(rateLimitSecret).byteLength >= 32;

  const clientIpHeaderPresent = request.headers.has(
    "cf-connecting-ip",
  );

  const clientIpValid = clientIp !== null;

  // Validate prerequisites directly so TypeScript narrows the types.
  if (
    !rateLimitSecret
    || !rateLimitSecretLengthValid
    || !clientIp
  ) {
    console.error(
      "[submit-lead] Submission prerequisites failed.",
      {
        rateLimitSecretPresent,
        rateLimitSecretLengthValid,
        clientIpHeaderPresent,
        clientIpValid,
      },
    );

    return failure(
      503,
      "submission_unavailable",
      "Inquiry submission is temporarily unavailable. Please try again later.",
      origin,
    );
  }

  try {
    const serviceClientResult = getServiceClient();
    const supabase = serviceClientResult.client;

    if (!supabase) {
      console.error(
        "[submit-lead] Supabase client unavailable.",
        serviceClientResult.diagnostics,
      );

      return failure(
        503,
        "submission_unavailable",
        "Inquiry submission is temporarily unavailable. Please try again later.",
        origin,
      );
    }

    const fingerprint = await hashClientIp(
      clientIp,
      rateLimitSecret,
    );

    const {
      data: allowed,
      error: rateLimitError,
    } = await supabase.rpc(
      "consume_lead_submission_rate_limit",
      {
        p_fingerprint: fingerprint,
      },
    );

    if (
      rateLimitError
      || typeof allowed !== "boolean"
    ) {
      console.error(
        "[submit-lead] Rate-limit RPC failed or returned an unexpected response.",
      );

      return failure(
        503,
        "submission_unavailable",
        "Inquiry submission is temporarily unavailable. Please try again later.",
        origin,
      );
    }

    if (!allowed) {
      return failure(
        429,
        "rate_limited",
        "Too many inquiry attempts. Please wait a few minutes before trying again.",
        origin,
      );
    }

    if (
      !request.headers
        .get("content-type")
        ?.toLowerCase()
        .includes("application/json")
    ) {
      return failure(
        415,
        "unsupported_media_type",
        "Submit the inquiry as JSON.",
        origin,
      );
    }

    const body = await readBoundedBody(request);

    if (body.status === "too_large") {
      return failure(
        413,
        "payload_too_large",
        "The inquiry is too large to submit.",
        origin,
      );
    }

    if (body.status === "invalid") {
      return failure(
        400,
        "invalid_json",
        "The inquiry could not be read. Please check the form and try again.",
        origin,
      );
    }

    let parsedBody: unknown;

    try {
      parsedBody = JSON.parse(body.text);
    } catch {
      return failure(
        400,
        "invalid_json",
        "The inquiry could not be read. Please check the form and try again.",
        origin,
      );
    }

    const normalized = normalizeSubmission(parsedBody);

    if (!normalized.valid) {
      return failure(
        400,
        "invalid_submission",
        "Please check your inquiry details and preferred contact information.",
        origin,
      );
    }

    const { error: insertError } = await supabase
      .from("leads")
      .insert(normalized.lead);

    if (insertError) {
      if (
        ["23502", "23514", "22001", "22P02"].includes(
          insertError.code ?? "",
        )
      ) {
        return failure(
          400,
          "invalid_submission",
          "Please check your inquiry details and preferred contact information.",
          origin,
        );
      }

      console.error(
        "[submit-lead] Lead insert failed.",
      );

      return failure(
        500,
        "submission_failed",
        "We could not submit your inquiry. Please try again later.",
        origin,
      );
    }

    return response(
      201,
      {
        success: true,
        message: "Your inquiry has been received.",
      },
      origin,
    );
  } catch {
    console.error(
      "[submit-lead] Unexpected submission failure.",
    );

    return failure(
      500,
      "submission_failed",
      "We could not submit your inquiry. Please try again later.",
      origin,
    );
  }
});

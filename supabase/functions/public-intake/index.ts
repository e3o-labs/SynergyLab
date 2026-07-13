import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};

type LinkPayload = {
  valid?: boolean;
  error_code?: string | null;
  invite?: {
    id?: string;
    survey_id?: string;
    status?: string;
    raw_status?: string;
    expires_at?: string;
    max_submission_count?: number;
    submission_count?: number;
    opened_at?: string | null;
    submitted_at?: string | null;
    revoked_at?: string | null;
  } | null;
  subject?: {
    display_name?: string | null;
    respondent_alias?: string | null;
  } | null;
  survey?: {
    id?: string;
    title?: string;
    version?: string;
    questions?: Array<{
      id: string;
      category: string;
      prompt_text?: string | null;
      prompt_left: string;
      prompt_right: string;
      domain_key?: string | null;
      construct_key?: string | null;
      score_direction?: string | null;
      weight?: number | null;
      interpretation_note?: string | null;
      order_index: number;
    }>;
  } | null;
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function errorResponse(message: string, status = 400, code = "bad_request", details?: unknown) {
  return jsonResponse(
    {
      error: {
        code,
        message,
        details: details ?? null,
      },
    },
    status,
  );
}

function getRouteSegments(url: string) {
  const pathname = new URL(url).pathname;
  const parts = pathname.split("/").filter(Boolean);
  const functionIndex = parts.lastIndexOf("public-intake");
  return functionIndex >= 0 ? parts.slice(functionIndex + 1) : parts;
}

function maskDisplayName(displayName: string | null | undefined) {
  const value = (displayName ?? "").trim();
  if (!value) return null;
  if (value.length === 1) return value;
  if (value.length === 2) return `${value[0]}*`;
  return `${value[0]}${"*".repeat(value.length - 2)}${value[value.length - 1]}`;
}

function extractClientIp(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (!forwarded) return null;
  return forwarded.split(",")[0]?.trim() || null;
}

async function sha256Hex(value: string | null) {
  if (!value) return null;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function mapLinkErrorCodeToStatus(errorCode?: string | null) {
  switch (errorCode) {
    case "not_found":
      return 404;
    case "revoked":
    case "expired":
    case "submitted":
      return 410;
    case "token_required":
      return 400;
    default:
      return 400;
  }
}

function mapSubmitErrorToStatus(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("invite not found")) return 404;
  if (
    normalized.includes("invite revoked") ||
    normalized.includes("invite expired") ||
    normalized.includes("submission limit reached")
  ) {
    return 410;
  }
  if (
    normalized.includes("responses must be an array") ||
    normalized.includes("skills must be an array") ||
    normalized.includes("ax observations must be an array") ||
    normalized.includes("invalid") ||
    normalized.includes("mismatch") ||
    normalized.includes("required") ||
    normalized.includes("too long")
  ) {
    return 400;
  }
  return 500;
}

function isMissingAxObservationRpcSignatureError(error: { code?: string; message?: string }) {
  const normalized = String(error?.message || "").toLowerCase();
  return (
    error?.code === "PGRST202" &&
    normalized.includes("submit_public_intake") &&
    normalized.includes("ax_observations_json")
  );
}

async function getPublicLink(token: string, markOpened: boolean) {
  const { data, error } = await supabaseAdmin.rpc("get_public_intake_link", {
    raw_token: token,
    mark_opened: markOpened,
  });
  if (error) {
    throw new Error(error.message || "Failed to resolve public intake link");
  }
  return data as LinkPayload | null;
}

async function submitPublicIntake(
  token: string,
  body: {
    respondent_name?: string | null;
    responses?: unknown;
    skills?: unknown;
    ax_observations?: unknown;
    consent_version?: string | null;
  },
  meta: {
    clientIpHash: string | null;
    userAgentHash: string | null;
  },
) {
  const baseArgs = {
    raw_token: token,
    responses_json: body.responses ?? null,
    skills_json: body.skills ?? null,
    respondent_name: body.respondent_name ?? null,
    consent_version: body.consent_version ?? null,
    client_ip_hash: meta.clientIpHash,
    user_agent_hash: meta.userAgentHash,
  };
  const { data, error } = await supabaseAdmin.rpc("submit_public_intake", {
    ...baseArgs,
    ax_observations_json: body.ax_observations ?? [],
  });
  if (error && isMissingAxObservationRpcSignatureError(error)) {
    const fallback = await supabaseAdmin.rpc("submit_public_intake", baseArgs);
    if (fallback.error) {
      throw new Error(fallback.error.message || "Failed to submit public intake");
    }
    return fallback.data;
  }
  if (error) {
    throw new Error(error.message || "Failed to submit public intake");
  }
  return data;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  const routeSegments = getRouteSegments(req.url);
  const token = routeSegments[0];

  if (!token) {
    return errorResponse("Token is required.", 400, "token_required");
  }

  try {
    if (req.method === "GET" && routeSegments.length === 1) {
      const link = await getPublicLink(token, true);
      if (!link?.valid) {
        return errorResponse(
          "Public intake link is not available.",
          mapLinkErrorCodeToStatus(link?.error_code),
          link?.error_code ?? "invalid_link",
        );
      }

      return jsonResponse({
        invite: {
          id: link.invite?.id ?? null,
          status: link.invite?.status ?? null,
          expires_at: link.invite?.expires_at ?? null,
          submission_count: link.invite?.submission_count ?? 0,
          max_submission_count: link.invite?.max_submission_count ?? 1,
        },
        subject: {
          display_name_masked: maskDisplayName(link.subject?.display_name),
          // 관리자가 발급 시 부여한 비식별 가명. 미지정 초대(구 스키마 포함)는 null.
          respondent_alias: link.subject?.respondent_alias ?? null,
        },
        survey: {
          id: link.survey?.id ?? null,
          title: link.survey?.title ?? null,
          version: link.survey?.version ?? null,
          questions: Array.isArray(link.survey?.questions) ? link.survey?.questions : [],
        },
      });
    }

    if (req.method === "POST" && routeSegments.length === 2 && routeSegments[1] === "submit") {
      let body: {
        respondent_name?: string | null;
        responses?: unknown;
        skills?: unknown;
        ax_observations?: unknown;
        consent_version?: string | null;
      };
      try {
        body = await req.json();
      } catch {
        return errorResponse("Request body must be valid JSON.", 400, "invalid_json");
      }

      const clientIpHash = await sha256Hex(extractClientIp(req));
      const userAgentHash = await sha256Hex(req.headers.get("user-agent"));
      const result = await submitPublicIntake(token, body, {
        clientIpHash,
        userAgentHash,
      });

      return jsonResponse(result, 201);
    }

    return errorResponse("Route not found.", 404, "not_found");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return errorResponse(
      message,
      mapSubmitErrorToStatus(message),
      "public_intake_error",
    );
  }
});

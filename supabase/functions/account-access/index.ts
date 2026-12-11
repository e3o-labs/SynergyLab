import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

// 이메일 인증 기반 계정 접근.
// - 관리자가 signup_allowlist에 등록한 이메일만 인증 메일을 받을 수 있다.
// - 아직 계정이 없으면 초대 메일(링크 클릭 후 비밀번호 설정), 이미 계정이 있으면 비밀번호 재설정 메일을 보낸다.
// - 허용 여부/계정 존재 여부가 응답으로 드러나지 않도록 항상 같은 안내 문구를 반환한다.
// - 전제: Supabase Auth의 "Allow new users to sign up"을 꺼서 이 함수를 거치지 않는 직접 가입을 막는다.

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
  "Access-Control-Allow-Methods": "POST,OPTIONS",
  "Access-Control-Max-Age": "86400",
};

const COOLDOWN_SECONDS = 60;
// 배포 환경은 Function secret ACCOUNT_ACCESS_REDIRECT_ORIGINS(쉼표 구분, 첫 항목이 기본 주소)를 반드시 설정한다.
// 미설정 시에는 로컬 개발 주소만 허용해, 다른 설치본의 인증 링크가 엉뚱한 사이트로 가지 않게 한다.
const DEFAULT_REDIRECT_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NEUTRAL_MESSAGE =
  "허용된 이메일이면 인증 메일을 보냈습니다. 메일함(스팸함 포함)을 확인해 주세요. 메일이 오지 않으면 관리자에게 허용 여부를 확인하세요.";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function errorResponse(message: string, status = 400, code = "bad_request") {
  return jsonResponse({ error: { code, message } }, status);
}

function normalizeEmail(value: unknown) {
  return String(value ?? "").trim().toLowerCase();
}

function isValidEmail(email: string) {
  return email.length >= 3 && email.length <= 254 && EMAIL_PATTERN.test(email);
}

function allowedRedirectOrigins() {
  const configured = (Deno.env.get("ACCOUNT_ACCESS_REDIRECT_ORIGINS") ?? "")
    .split(",")
    .map((item) => item.trim().replace(/\/$/, ""))
    .filter(Boolean);
  return configured.length > 0 ? configured : DEFAULT_REDIRECT_ORIGINS;
}

// 인증 링크가 되돌아올 주소. 허용된 origin만 받고, 그 외에는 기본 운영 주소로 대체한다(피싱성 리다이렉트 방지).
function pickRedirectTo(value: unknown) {
  const origins = allowedRedirectOrigins();
  if (typeof value === "string" && value) {
    try {
      const origin = new URL(value).origin;
      if (origins.includes(origin)) {
        return `${origin}/`;
      }
    } catch {
      // fall through to default
    }
  }
  return `${origins[0]}/`;
}

function isAlreadyRegistered(error: { status?: number; code?: string; message?: string }) {
  return (
    error.code === "email_exists" ||
    error.status === 422 ||
    /already|registered|exists/i.test(error.message ?? "")
  );
}

async function sendAccessEmail(email: string, redirectTo: string) {
  const { error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, { redirectTo });
  if (!error) return "invited";
  if (!isAlreadyRegistered(error)) throw error;

  const { error: resetError } = await supabaseAdmin.auth.resetPasswordForEmail(email, { redirectTo });
  if (resetError) throw resetError;
  return "reset";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return errorResponse("Method not allowed", 405, "method_not_allowed");
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return errorResponse("JSON 본문이 필요합니다.", 400, "invalid_json");
  }

  const email = normalizeEmail(body?.email);
  if (!isValidEmail(email)) {
    return errorResponse("올바른 이메일 형식이 아닙니다.", 400, "invalid_email");
  }
  const redirectTo = pickRedirectTo(body?.redirect_to);

  // 허용 여부/발송 실패를 응답으로 구분하지 않는다. 결과는 서버 로그와 허용 목록의 요청 이력으로만 확인한다.
  try {
    const { data: claim, error: claimError } = await supabaseAdmin.rpc("claim_signup_request", {
      target_email: email,
      cooldown_seconds: COOLDOWN_SECONDS,
    });
    if (claimError) throw claimError;

    if (claim === "ok") {
      const mode = await sendAccessEmail(email, redirectTo);
      console.log(`account-access: claim=ok mail=${mode}`);
    } else {
      console.log(`account-access: claim=${claim}`);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`account-access: failed (${message})`);
  }

  return jsonResponse({ ok: true, message: NEUTRAL_MESSAGE });
});

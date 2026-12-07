#!/usr/bin/env node
// Supabase Edge Function 배포(Management API 직접 호출).
// supabase CLI가 `sbp_v0_...` 형식의 새 Personal Access Token을 거부하는 환경에서도 배포할 수 있다.
//
// 사용법:
//   SUPABASE_ACCESS_TOKEN=<PAT> node scripts/ops/deploy-edge-function.mjs account-access
//   SUPABASE_ACCESS_TOKEN=<PAT> node scripts/ops/deploy-edge-function.mjs public-intake
// 옵션:
//   --project-ref <ref>   기본값은 demo/.env 의 VITE_SUPABASE_URL 에서 추출
//   --verify-jwt          JWT 검증을 켠다(기본은 꺼짐. 비로그인 호출이 필요한 함수라 기본 off)
// 토큰 값은 출력하지 않는다. 사용 후 대시보드에서 토큰을 폐기하세요.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..', '..');

function readDemoEnv(key) {
  const file = path.join(repoRoot, 'demo', '.env');
  if (!fs.existsSync(file)) return null;
  for (const raw of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith(`${key}=`)) return line.slice(key.length + 1).trim().replace(/^"(.*)"$/, '$1');
  }
  return null;
}

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const idx = args.indexOf(name);
  return idx >= 0 ? args[idx + 1] : null;
};
const functionName = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--project-ref');

if (!functionName || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(functionName)) {
  console.error('Usage: SUPABASE_ACCESS_TOKEN=<PAT> node scripts/ops/deploy-edge-function.mjs <function-name> [--project-ref <ref>] [--verify-jwt]');
  process.exit(1);
}

const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  console.error('Missing env var: SUPABASE_ACCESS_TOKEN');
  process.exit(1);
}

let projectRef = option('--project-ref');
if (!projectRef) {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || readDemoEnv('VITE_SUPABASE_URL');
  projectRef = url ? new URL(url).hostname.split('.')[0] : null;
}
if (!projectRef) {
  console.error('Could not determine the project ref. Pass --project-ref <ref>.');
  process.exit(1);
}

const entryFile = path.join(repoRoot, 'supabase', 'functions', functionName, 'index.ts');
if (!fs.existsSync(entryFile)) {
  console.error(`Function source not found: supabase/functions/${functionName}/index.ts`);
  process.exit(1);
}

const form = new FormData();
form.append(
  'metadata',
  new Blob(
    [JSON.stringify({ entrypoint_path: 'index.ts', verify_jwt: flag('--verify-jwt'), name: functionName })],
    { type: 'application/json' },
  ),
);
form.append('file', new Blob([fs.readFileSync(entryFile, 'utf8')], { type: 'application/typescript' }), 'index.ts');

const res = await fetch(
  `https://api.supabase.com/v1/projects/${projectRef}/functions/deploy?slug=${encodeURIComponent(functionName)}`,
  { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form },
);
const text = await res.text();
let body = null;
try {
  body = JSON.parse(text);
} catch {
  body = null;
}

if (!res.ok) {
  console.error(`Deploy failed (HTTP ${res.status}): ${body?.message || text.slice(0, 300)}`);
  process.exit(1);
}

console.log(
  `Deployed ${body.slug}: version=${body.version} status=${body.status} verify_jwt=${body.verify_jwt}`,
);

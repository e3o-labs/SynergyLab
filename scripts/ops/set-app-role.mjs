#!/usr/bin/env node
// Sets the app_role of an existing account — use it to make the first admin of a
// new SynergyLab install (hosted or local). The account must already exist in
// Supabase Auth (create it in the Supabase dashboard: Authentication > Users > Add user).
//
// Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, read from the environment or
// from scripts/smoke/.env. The service role key never leaves your machine.
//
// Usage: node scripts/ops/set-app-role.mjs <email> <user|registrar|manager|admin>

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..', '..');
export const APP_ROLES = ['user', 'registrar', 'manager', 'admin'];

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]]) continue;
    process.env[match[1]] = match[2].replace(/^"(.*)"$/, '$1');
  }
}

async function call(method, url, key, body) {
  const res = await fetch(url, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: 'return=representation',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${new URL(url).pathname} -> HTTP ${res.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}

async function main() {
  const [emailArg, role] = process.argv.slice(2);
  if (!emailArg || !APP_ROLES.includes(role)) {
    console.error(`Usage: node scripts/ops/set-app-role.mjs <email> <${APP_ROLES.join('|')}>`);
    process.exit(2);
  }
  loadEnvFile(path.join(repoRoot, 'scripts', 'smoke', '.env'));
  const baseUrl = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!baseUrl || !key) {
    console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (environment or scripts/smoke/.env).');
    process.exit(2);
  }

  const email = emailArg.trim().toLowerCase();
  let user = null;
  for (let page = 1; page <= 50 && !user; page += 1) {
    const data = await call('GET', `${baseUrl}/auth/v1/admin/users?page=${page}&per_page=200`, key);
    const users = data?.users || [];
    user = users.find((u) => (u.email || '').toLowerCase() === email) || null;
    if (users.length < 200) break;
  }
  if (!user) {
    console.error(`No Auth account with email ${email}. Create it first (Authentication > Users > Add user).`);
    process.exit(1);
  }
  const rows = await call('PATCH', `${baseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}`, key, {
    app_role: role,
  });
  if (!Array.isArray(rows) || rows.length !== 1) {
    console.error(`Account exists but has no profiles row (id ${user.id}). Apply the schema migrations first.`);
    process.exit(1);
  }
  console.log(`${email} -> app_role=${role}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}

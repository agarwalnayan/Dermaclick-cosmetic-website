#!/usr/bin/env node
// Google Search Console reporting, without any npm dependency.
//   npm run gsc                    performance for Nepal (+ totals) for the last 28 days
//   npm run gsc -- --days 90       a longer window
//   npm run gsc -- --india         also break out India (the other areaServed market)
//   npm run gsc -- --inspect       URL Inspection API over every sitemap URL (index status)
//   npm run gsc -- --out file.md   also save the report as markdown
//   npm run gsc -- --login         one-time browser sign-in with your own Google account (OAuth)
//
// Auth — either a service account or OAuth:
//   Service account: console.cloud.google.com -> enable "Google Search Console API" -> IAM -> Service Accounts
//     -> create -> Keys -> JSON key -> save as gsc-service-account.json (repo root, gitignored)
//     -> Search Console -> Settings -> Users and permissions -> add the service account e-mail
//   OAuth (use this if Search Console refuses the service account e-mail):
//     1. console.cloud.google.com -> enable "Google Search Console API" -> APIs & Services -> Credentials
//        -> Create credentials -> OAuth client ID -> Desktop app -> download JSON as gsc-oauth-client.json
//     2. npm run gsc -- --login  (opens the browser once; token is saved to gsc-oauth-token.json)
// Full steps: docs/SEARCH_CONSOLE.md
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = (() => { const m = fs.readFileSync(path.join(ROOT, 'src/config/site.js'), 'utf8').match(/url:\s*'([^']*)'/); return (m?.[1] || '').replace(/\/+$/, ''); })();
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const API = 'https://searchconsole.googleapis.com';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const CREDENTIALS_CANDIDATES = ['gsc-service-account.json', 'gsc-credentials.json'];
const OAUTH_CLIENT_CANDIDATES = ['gsc-oauth-client.json', 'gsc-oauth-credentials.json'];
const OAUTH_TOKEN_FILE = 'gsc-oauth-token.json';

const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : def; };
const flag = (name) => process.argv.includes(`--${name}`);
const die = (msg) => { console.error(`gsc: ${msg}`); process.exit(1); };
const b64u = (buf) => Buffer.from(buf).toString('base64url');

function loadCredentials() {
  const envJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (envJson) return JSON.parse(envJson);
  const found = [process.env.GOOGLE_APPLICATION_CREDENTIALS, ...CREDENTIALS_CANDIDATES.map((f) => path.join(ROOT, f))]
    .find((f) => f && fs.existsSync(f));
  if (!found) {
    die(`no service-account credentials found.\n  Save the JSON key as ${CREDENTIALS_CANDIDATES[0]} in the project root\n  (or set GOOGLE_APPLICATION_CREDENTIALS). Full steps: docs/SEARCH_CONSOLE.md`);
  }
  return JSON.parse(fs.readFileSync(found, 'utf8'));
}

async function accessToken(creds) {
  if (!creds.client_email || !creds.private_key) die('credentials file is not a service-account JSON key (missing client_email/private_key).');
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64u(JSON.stringify({ iss: creds.client_email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 }));
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${head}.${claims}`);
  const jwt = `${head}.${claims}.${b64u(signer.sign(creds.private_key.replace(/\\n/g, '\n')))}`;
  const res = await fetch(TOKEN_URL, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  const data = await res.json();
  if (!res.ok || !data.access_token) die(`token exchange failed (${res.status}): ${data.error_description || data.error}`);
  return data.access_token;
}

/* ---------- OAuth (Sign in with your own Google account, no service account needed) ---------- */
function findOAuthClient() {
  const found = OAUTH_CLIENT_CANDIDATES.map((f) => path.join(ROOT, f)).find((f) => fs.existsSync(f));
  if (!found) return null;
  const raw = JSON.parse(fs.readFileSync(found, 'utf8'));
  const c = raw.installed || raw.web;
  if (!c?.client_id || !c?.client_secret) die(`${path.basename(found)} is not an OAuth client JSON (expected an "installed" Desktop-app client from console.cloud.google.com).`);
  return { clientId: c.client_id, clientSecret: c.client_secret, file: found };
}
function oauthTokenPath() { return path.join(ROOT, OAUTH_TOKEN_FILE); }
function saveOAuthToken(data) {
  fs.writeFileSync(oauthTokenPath(), JSON.stringify(data, null, 2), { mode: 0o600 });
  try { fs.chmodSync(oauthTokenPath(), 0o600); } catch {}
}
const openBrowser = (url) => {
  const cmd = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  try { spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true }).unref(); } catch {}
};
async function oauthLogin(client) {
  const server = http.createServer();
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const port = server.address().port;
  const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;
  const state = crypto.randomBytes(16).toString('hex');
  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.search = new URLSearchParams({
    client_id: client.clientId, redirect_uri: redirectUri, response_type: 'code', scope: SCOPE,
    access_type: 'offline', prompt: 'consent', state,
  }).toString();
  const codePromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('sign-in timed out after 10 minutes')), 10 * 60 * 1000);
    server.on('request', (req, res) => {
      const u = new URL(req.url, redirectUri);
      if (u.pathname !== '/oauth2callback') { res.writeHead(404).end(); return; }
      const reply = (msg) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(`<!doctype html><meta charset="utf-8"><title>Search Console login</title><body style="font-family:system-ui;padding:40px"><h2>${msg}</h2></body>`); };
      if (u.searchParams.get('error')) { reply('Sign-in was cancelled. You can close this tab.'); clearTimeout(timer); resolve({ error: u.searchParams.get('error') }); return; }
      if (u.searchParams.get('state') !== state) { reply('State mismatch. Please re-run the login command.'); return; }
      const code = u.searchParams.get('code');
      if (!code) { reply('No code returned. Please re-run the login command.'); return; }
      reply('Dermaclick GSC reporting is authorised. You can close this tab and return to the terminal.');
      clearTimeout(timer); resolve({ code });
    });
  });
  console.log('\nOpen this URL in the browser signed in to the Google account that owns the Search Console property:\n');
  console.log(`  ${authUrl}\n`);
  openBrowser(authUrl.toString());
  const result = await codePromise;
  server.close();
  if (result.error) die(`Google sign-in failed: ${result.error}`);
  const res = await fetch(TOKEN_URL, {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code: result.code, client_id: client.clientId, client_secret: client.clientSecret, redirect_uri: redirectUri }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) die(`OAuth token exchange failed (${res.status}): ${data.error_description || data.error}`);
  if (!data.refresh_token) die('Google did not return a refresh token. Remove the app from your Google account permissions (myaccount.google.com/permissions) and run --login again.');
  const saved = { client_id: client.clientId, refresh_token: data.refresh_token, access_token: data.access_token, expiry: Date.now() + (data.expires_in || 3600) * 1000, scope: data.scope, obtained_at: new Date().toISOString() };
  saveOAuthToken(saved);
  console.log(`Saved OAuth token to ${OAUTH_TOKEN_FILE} (gitignored).\n`);
  return data.access_token;
}
async function oauthAccessToken(client) {
  if (!client) die(`found ${OAUTH_TOKEN_FILE} but no OAuth client JSON (${OAUTH_CLIENT_CANDIDATES[0]}). See docs/SEARCH_CONSOLE.md.`);
  const saved = JSON.parse(fs.readFileSync(oauthTokenPath(), 'utf8'));
  if (saved.client_id !== client.clientId) die(`OAuth token was issued for a different client. Run: npm run gsc -- --login`);
  if (saved.access_token && saved.expiry && Date.now() < saved.expiry - 60000) return saved.access_token;
  const res = await fetch(TOKEN_URL, {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: saved.refresh_token, client_id: client.clientId, client_secret: client.clientSecret }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) die(`OAuth token refresh failed (${res.status}): ${data.error_description || data.error}. Run: npm run gsc -- --login`);
  saveOAuthToken({ ...saved, access_token: data.access_token, expiry: Date.now() + (data.expires_in || 3600) * 1000 });
  return data.access_token;
}

const api = async (token, urlPath, body) => {
  const res = await fetch(`${API}${urlPath}`, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) die(`API ${urlPath} failed (${res.status}): ${data.error?.message || res.statusText}`);
  return data;
};

async function resolveProperty(token) {
  const { siteEntry = [] } = await api(token, '/webmasters/v3/sites');
  if (!siteEntry.length) die('the service account has no Search Console properties. Add its e-mail in Search Console -> Settings -> Users and permissions.');
  const urlProp = siteEntry.find((s) => s.siteUrl === `${SITE_URL}/`);
  const domainProp = siteEntry.find((s) => s.siteUrl === `sc-domain:${new URL(SITE_URL).hostname.replace(/^www\./, '')}`);
  const exact = urlProp || domainProp;
  if (!exact) die(`none of the granted properties matches ${SITE_URL}. Granted: ${siteEntry.map((s) => s.siteUrl).join(', ')}`);
  if (exact.permissionLevel === 'siteUnverifiedUser') die(`${exact.siteUrl} lists this account as unverified.`);
  return exact.siteUrl;
}

const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const pct = (v) => `${(v * 100).toFixed(1)}%`;
const pos = (v) => (v ? v.toFixed(1) : '-');

async function analytics(token, siteUrl, { days, country, dimension }) {
  const end = daysAgo(3); // GSC data lags a couple of days
  const start = daysAgo(days + 2);
  const body = {
    startDate: start, endDate: end, dataState: 'all',
    ...(country ? { dimensionFilterGroups: [{ groupType: 'and', filters: [{ dimension: 'country', expression: country }] }] } : {}),
    ...(dimension ? { dimensions: [dimension], rowLimit: dimension === 'query' ? 20 : 10 } : {}),
  };
  const { rows = [] } = await api(token, `/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, body);
  const t = rows[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  return { start, end, total: t, rows };
}

const line = (r) => `  ${String(r.keys[0]).slice(0, 44).padEnd(46)} ${String(Math.round(r.clicks)).padStart(6)}  ${String(Math.round(r.impressions)).padStart(8)}  ${pct(r.ctr).padStart(7)}  ${pos(r.position).padStart(6)}`;

function section(out, title, data, withRows) {
  const { total } = data;
  out.push('', `## ${title}`);
  out.push(`Clicks ${Math.round(total.clicks)} | Impressions ${Math.round(total.impressions)} | CTR ${pct(total.ctr || 0)} | Avg. position ${pos(total.position)}`);
  if (withRows && data.rows.length) {
    out.push('', '| | Clicks | Impr. | CTR | Pos |', '|---|---|---|---|---|');
    for (const r of data.rows) out.push(`| ${r.keys[0]} | ${Math.round(r.clicks)} | ${Math.round(r.impressions)} | ${pct(r.ctr)} | ${pos(r.position)} |`);
  } else if (withRows) out.push('', '_No search data for this window yet._');
}

async function inspectUrls(token, siteUrl) {
  const smPath = path.join(ROOT, 'dist', 'sitemap.xml');
  let urls;
  if (fs.existsSync(smPath)) urls = [...fs.readFileSync(smPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  else {
    const res = await fetch(`${SITE_URL}/sitemap.xml`);
    urls = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  }
  const rows = [];
  for (const url of urls) {
    const { inspectionResult = {} } = await api(token, '/v1/urlInspection/index:inspect', { siteUrl, inspectionUrl: url });
    const idx = inspectionResult.indexStatusResult || {};
    rows.push({ url, verdict: idx.verdict || '?', coverage: idx.coverageState || '?', crawl: (idx.lastCrawlTime || '').slice(0, 10) });
    console.log(`  ${rows.at(-1).verdict.padEnd(8)} ${url}  (${rows.at(-1).coverage}${rows.at(-1).crawl ? `, crawled ${rows.at(-1).crawl}` : ''})`);
    await new Promise((r) => setTimeout(r, 1100)); // inspection quota: 600/min, 2000/day
  }
  return rows;
}

async function getAccessToken() {
  const oauthClient = findOAuthClient();
  if (flag('login')) {
    if (!oauthClient) die(`--login needs an OAuth client JSON saved as ${OAUTH_CLIENT_CANDIDATES[0]} in the project root.\n  Create one: console.cloud.google.com -> enable "Google Search Console API" -> APIs & Services -> Credentials\n  -> Create credentials -> OAuth client ID -> Desktop app -> Download JSON. Steps: docs/SEARCH_CONSOLE.md`);
    return oauthLogin(oauthClient);
  }
  if (oauthClient && fs.existsSync(oauthTokenPath())) return oauthAccessToken(oauthClient);
  const hasService = process.env.GOOGLE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_APPLICATION_CREDENTIALS || CREDENTIALS_CANDIDATES.some((f) => fs.existsSync(path.join(ROOT, f)));
  if (hasService) return accessToken(loadCredentials());
  if (oauthClient) die(`found ${path.basename(oauthClient.file)} but no ${OAUTH_TOKEN_FILE} yet. Run: npm run gsc -- --login`);
  die(`no credentials found.\n  Option A (OAuth, easiest): save an OAuth Desktop-app client as ${OAUTH_CLIENT_CANDIDATES[0]} and run: npm run gsc -- --login\n  Option B (service account): save the JSON key as ${CREDENTIALS_CANDIDATES[0]} (or set GOOGLE_APPLICATION_CREDENTIALS).\n  Full steps: docs/SEARCH_CONSOLE.md`);
}

const token = await getAccessToken();
const siteUrl = await resolveProperty(token);
const days = Number(arg('days', 28));
if (!Number.isFinite(days) || days < 1) die('--days must be a number >= 1.');
console.log(`Search Console report — ${siteUrl} — last ${days} days (${daysAgo(days + 2)} → ${daysAgo(3)})`);

const md = [`# Search Console report — ${siteUrl}`, '', `_Window: ${daysAgo(days + 2)} → ${daysAgo(3)} (generated ${new Date().toISOString().slice(0, 10)})_`];
const nepal = await analytics(token, siteUrl, { days, country: 'NPL' });
section(md, 'Nepal (NPL)', nepal, false);
console.log(`\nNEPAL   clicks ${Math.round(nepal.total.clicks).toString().padStart(6)}  impressions ${Math.round(nepal.total.impressions).toString().padStart(7)}  CTR ${pct(nepal.total.ctr || 0).padStart(6)}  avg pos ${pos(nepal.total.position)}`);
for (const dim of ['query', 'page']) {
  const data = await analytics(token, siteUrl, { days, country: 'NPL', dimension: dim });
  console.log(`\n  Top ${dim}s in Nepal:`);
  if (data.rows.length) data.rows.forEach((r) => console.log(line(r))); else console.log('  (no data yet)');
  if (data.rows.length) { md.push('', `### Top ${dim}s in Nepal`, '', dim === 'query' ? '| Query | Clicks | Impr. | CTR | Pos |' : '| Page | Clicks | Impr. | CTR | Pos |', '|---|---|---|---|---|'); for (const r of data.rows) md.push(`| ${r.keys[0]} | ${Math.round(r.clicks)} | ${Math.round(r.impressions)} | ${pct(r.ctr)} | ${pos(r.position)} |`); }
}
if (flag('india')) {
  const india = await analytics(token, siteUrl, { days, country: 'IND' });
  section(md, 'India (IND)', india, false);
  console.log(`\nINDIA   clicks ${Math.round(india.total.clicks).toString().padStart(6)}  impressions ${Math.round(india.total.impressions).toString().padStart(7)}  CTR ${pct(india.total.ctr || 0).padStart(6)}  avg pos ${pos(india.total.position)}`);
}
if (flag('inspect')) {
  console.log('\nURL inspection (all sitemap URLs):');
  const rows = await inspectUrls(token, siteUrl);
  md.push('', '## Index status (URL Inspection API)', '', '| URL | Verdict | Coverage | Last crawl |', '|---|---|---|---|');
  for (const r of rows) md.push(`| ${r.url} | ${r.verdict} | ${r.coverage} | ${r.crawl || '-'} |`);
}
const out = arg('out');
if (out) { fs.writeFileSync(path.resolve(out), md.join('\n') + '\n'); console.log(`\nsaved markdown report to ${path.resolve(out)}`); }

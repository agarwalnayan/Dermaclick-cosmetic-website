#!/usr/bin/env node
// Google Search Console reporting, without any npm dependency.
//   npm run gsc                    performance for Nepal (+ totals) for the last 28 days
//   npm run gsc -- --days 90       a longer window
//   npm run gsc -- --india         also break out India (the other areaServed market)
//   npm run gsc -- --inspect       URL Inspection API over every sitemap URL (index status)
//   npm run gsc -- --out file.md   also save the report as markdown
//
// Setup (one time, ~5 minutes) — see docs/SEARCH_CONSOLE.md:
//   1. console.cloud.google.com -> create project -> enable "Google Search Console API"
//   2. IAM -> Service Accounts -> create -> Keys -> JSON key -> save as gsc-service-account.json (repo root, gitignored)
//   3. Search Console -> Settings -> Users and permissions -> add the service account e-mail (permission: Full or Restricted)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = (() => { const m = fs.readFileSync(path.join(ROOT, 'src/config/site.js'), 'utf8').match(/url:\s*'([^']*)'/); return (m?.[1] || '').replace(/\/+$/, ''); })();
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const API = 'https://searchconsole.googleapis.com';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const CREDENTIALS_CANDIDATES = ['gsc-service-account.json', 'gsc-credentials.json'];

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

const creds = loadCredentials();
const token = await accessToken(creds);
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

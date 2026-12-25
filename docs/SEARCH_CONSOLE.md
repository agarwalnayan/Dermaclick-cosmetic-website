# Google Search Console — setup & reporting

Dermaclick targets Nepal (and India). Search Console is the only place that shows what Nepali
searchers actually type and how the site ranks for it — GA4 shows visitors, GSC shows the search side.

Already verified? Skip to [3. Submit the sitemap](#3-submit-the-sitemap) and
[4. Automated reporting](#4-automated-reporting-npm-run-gsc).

---

## 1. Verify the property

Use a **Domain property** (`sc-domain:dermaclick.co.in`) if you can — it covers every subdomain
and both http/https in one property. Otherwise a **URL prefix** property for
`https://www.dermaclick.co.in/` works too.

**Option A — DNS (Cloudflare, recommended for domain properties)**
1. search.google.com/search-console → Add property → Domain → `dermaclick.co.in`.
2. Google shows a TXT record. In Cloudflare → DNS → add a TXT record on `@` with that value.
3. Back in Search Console, click Verify. Done — no code change needed.

**Option B — HTML tag (URL prefix properties)**
1. Add property → URL prefix → `https://www.dermaclick.co.in/` → choose "HTML tag".
2. Copy the `content="..."` value from Google's meta tag.
3. Put it in `.env` (repo root):
   ```
   VITE_GOOGLE_SITE_VERIFICATION=paste-content-value-here
   ```
4. Deploy (Cloudflare Pages). The tag is rendered into every page's `<head>` automatically.
5. Click Verify in Search Console.

## 2. Grant the reporting script access

`npm run gsc` reads your performance data through the Search Console API. One-time setup:

1. console.cloud.google.com → create a project (any name, e.g. "dermaclick-gsc").
2. APIs & Services → Library → enable **Google Search Console API**.
3. IAM & Admin → Service Accounts → **Create service account** (no roles needed) →
   Keys → **Add key → JSON** → the key file downloads.
4. Save the file as **`gsc-service-account.json`** in the project root (already gitignored — never commit it).
5. search.google.com/search-console → Settings → **Users and permissions** →
   **Add user** → paste the service account e-mail (`...@...iam.gserviceaccount.com`) →
   permission **Full** (or Restricted; read-only data is enough).

## 2a. Alternative: sign in with your own Google account (OAuth)

Use this if Search Console's "Add user" says **"email not found"** for the service account (or you'd rather not
add a service account at all). It uses the Google account that already owns the Search Console property.

1. console.cloud.google.com → enable **Google Search Console API** (same project as before is fine).
2. APIs & Services → **Credentials** → **Create credentials** → **OAuth client ID** →
   Application type **Desktop app** → Create → **Download JSON**.
3. Save it as **`gsc-oauth-client.json`** in the project root (gitignored).
4. Run:
   ```bash
   npm run gsc -- --login
   ```
   A browser opens — sign in with the Google account that owns the Search Console property and click Allow.
   The refresh token is saved to **`gsc-oauth-token.json`** (gitignored, chmod 600).
5. From then on `npm run gsc` uses that token automatically (and refreshes it as needed).

If Google says the app is unverified: click **Advanced → Go to … (unsafe)** — it's your own app and only requests
read-only Search Console access (`webmasters.readonly`).

## 3. Submit the sitemap

1. Search Console → **Sitemaps** → enter `sitemap.xml` → Submit.
   (Full URL: `https://www.dermaclick.co.in/sitemap.xml` — it lists every product, category and guide page.)
2. After each new content deploy, **URL Inspection** → paste the new URL → **Request indexing**.
3. The sitemap is regenerated on every build from the same route list that prerenders the pages,
   so it never drifts from the real site.

## 4. Automated reporting (`npm run gsc`)

```bash
npm run gsc                 # Nepal performance, top queries + top pages, last 28 days
npm run gsc -- --days 90    # longer window
npm run gsc -- --india      # also show India (the other areaServed market)
npm run gsc -- --inspect    # live index status for every sitemap URL (URL Inspection API)
npm run gsc -- --out docs/gsc-report.md   # also save as markdown
```

What to look at each week:

| Question | Where |
|---|---|
| Is Nepal traffic growing? | `NEPAL clicks / impressions` trend across runs |
| What do Nepali searchers type? | Top queries in Nepal — feed these into guides & product seoTitles |
| Are the new guides indexed? | `--inspect`: every URL should be `PASS / Indexed` |
| Which pages earn clicks? | Top pages in Nepal — double down on what works |
| Brand SERP health | query filter `dermaclick` — watch the US "DermClick" and Daraz pages |

Data lag: Google reports with ~2–3 days delay, so the script's default window ends 3 days ago.
Query rows are sampled by Google; totals are the source of truth.

## 5. Expected timeline after deploy

- **Day 0–3:** Google recrawls the sitemap; guide URLs appear in "Pages" coverage.
- **Week 1–4:** brand + guide queries pick up impressions in Nepal (check weekly).
- **Month 2–3:** guides can reach page 1 for long-tail Nepal queries ("sunscreen spf 50 nepal",
  "vitamin c serum 10%"); keep adding one guide per month to widen the net.

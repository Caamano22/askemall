# AskEmAll

One question, asked once, sent to several AI providers at once — answers
shown side by side. Free: 5 queries/day, 3 free models. Pro ($10/mo or
$96/yr) adds GPT-4o, Claude and Gemini Pro. Credits: 100 queries for $5.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the API keys you have
npm run dev                  # http://localhost:3000
```

With no API keys set, the app still runs: each model card shows a clear
"not set up yet" state instead of failing. Add keys one at a time to light
models up.

## API keys (all free tiers)

| Model | Env var | Get a key |
| --- | --- | --- |
| Gemini Flash (Google) | `GEMINI_API_KEY` | https://aistudio.google.com/app/apikey |
| Llama 3.3 (Groq) | `GROQ_API_KEY` | https://console.groq.com/keys |
| Mistral (OpenRouter free) | `OPENROUTER_API_KEY` | https://openrouter.ai/keys |

Keys live only in `.env.local` / Vercel environment variables. They are read
on the server in `lib/providers.ts` and never sent to the browser.

## How it works

- `app/page.tsx` + `components/AskSection.tsx` — homepage, query box, results.
- `app/api/ask/route.ts` — POST fans the question out to the three free
  providers in parallel (20s timeout each, `Promise.allSettled`). One provider
  failing or being unconfigured never blocks the others; each result carries
  its own status (`ok` / `not_configured` / `error` / `timeout`).
- `app/api/quota/route.ts` — GET returns the free-tier count for today.
- `lib/quota.ts` — 5 queries/day per visitor, enforced server-side with an
  `httpOnly` cookie (`aq_usage`). Clearing cookies resets it; this is an MVP
  limit, not abuse-proof. A real account system replaces it.
- `app/a/[id]/page.tsx` — shareable answer pages.

## Payments (Stripe)

Pro and credits are sold through Stripe Checkout (hosted page — no card
data ever touches this app):

- `app/api/checkout/route.ts` — POST `{ plan }` (`pro_monthly`,
  `pro_yearly`, `credits`) creates a Checkout Session and returns its
  URL. Pro is a subscription with a **7-day free trial**; credits are a
  one-off payment. The pricing buttons in `components/UpgradeButton.tsx`
  post here and redirect.
- `app/billing/success/page.tsx` — where Checkout lands afterwards. It
  re-verifies the session with Stripe on the server, then the
  `GrantEntitlement` island calls…
- `app/api/billing/confirm/route.ts` — …which grants the entitlement
  into a signed, httpOnly cookie (`aq_ent`, `lib/entitlements.ts`).
  Granting is idempotent per checkout session.
- `app/api/stripe/webhook/route.ts` — verifies the Stripe signature
  against the **raw** body and handles `checkout.session.completed`,
  `customer.subscription.updated`, `customer.subscription.deleted`,
  `invoice.payment_failed`. With no database there is no server-side
  record to update, so v1 verifies, logs, and acknowledges (200) —
  entitlement state lives in the buyer's cookie (see limits in
  `lib/entitlements.ts`).

How entitlements change asking (`app/api/ask/route.ts`): active Pro
skips the daily cap (fair use: **500 queries/month**, counted in the
same cookie) and may pick the whole free roster; otherwise the 5/day
free quota applies, and when it runs out a purchased **credit** is
spent per query. `/api/quota` also reports `pro` / `credits` for
display.

### Stripe environment variables (server-only)

| Env var | What it is |
| --- | --- |
| `STRIPE_SECRET_KEY` | Secret key — sandbox `sk_test_…`, live `sk_live_…` |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret (`whsec_…`) for `/api/stripe/webhook` |
| `STRIPE_PRICE_PRO_MONTHLY` | Price id — Pro, $10/mo CAD |
| `STRIPE_PRICE_PRO_YEARLY` | Price id — Pro, $96/yr CAD |
| `STRIPE_PRICE_CREDITS` | Price id — 100 query credits, $5 CAD one-off |

With `STRIPE_SECRET_KEY` unset the whole site behaves as it did before
payments: checkout answers 503 "not configured" and the upgrade buttons
show their coming-soon notice. Nothing is charged in that state.

Sandbox objects (Geddit Stripe account → sandbox, created Dec 2026):

| Plan | Price id |
| --- | --- |
| Pro monthly $10 CAD | `price_1UjZqULZPwFHbFFLmyy1kc9m` |
| Pro yearly $96 CAD | `price_1UjZtiLZPwFHbFFLb49J0pNB` |
| Credits $5 CAD | `price_1UjZxkLZPwFHbFFLlQuh71NI` |

### Testing payments

1. Put the **sandbox** values of all five env vars in `.env.local`
   (or Vercel) and restart/deploy.
2. On the homepage pricing section, click a Pro or credits button —
   you land on Stripe's hosted checkout.
3. Pay with the test card `4242 4242 4242 4242`, any future expiry,
   any CVC. Pro starts its 7-day trial (no charge); credits complete
   immediately.
4. You return to `/billing/success`, which confirms with Stripe and
   activates the entitlement in your browser. Ask questions to see the
   daily cap gone (Pro) or credits counting down after 5 free queries.
5. Webhooks: point a sandbox webhook endpoint at
   `https://www.askemall.com/api/stripe/webhook` (or use the Stripe
   CLI locally) and watch events arrive in the dashboard's webhook log.

Going live = create the same products in live mode, swap the five env
vars for the live key, live price ids, and a live webhook secret, and
redeploy. No code changes.

Dec 6, 2026: sandbox env vars added in Vercel; redeployed so they take
effect for the end-to-end test.

## Shareable links: how persistence works (and its limits)

There is **no database**. A share link carries its own data: the question +
all answers are JSON-encoded, gzip-compressed and base64url-encoded into the
`/a/[id]` path segment (`lib/share.ts`). The share page decodes the id and
renders the same content.

Why this instead of a file store: on Vercel serverless the filesystem is
read-only except per-instance ephemeral `/tmp`, so a file-based store would
lose shared links across instances and redeploys. A self-contained link works
identically in local dev and on Vercel, with zero setup and zero cost.

Limits:
- **URL length.** A typical three-answer share compresses to ~1–3 KB, fine
  for browsers and chat apps. Very long answers can push the link past what
  some share targets truncate — the page then shows a friendly error.
- **Public by design.** Base64 is encoding, not encryption: anyone with the
  link can read the question and answers. Never put secrets in a share.
- **No server-side history, no revoking a link** once shared.

Free upgrade path when persistence outgrows this: Vercel KV / Upstash Redis
(free tier) or Supabase (free tier) — store the payload by a short id and
keep the same `/a/[id]` route.

## Deploy to Vercel

1. Push this folder to a GitHub repo (it is not a git repo yet).
2. In Vercel: **Add New → Project → import the repo**. Framework: Next.js.
3. Add the three `*_API_KEY` env vars (and `NEXT_PUBLIC_SITE_URL`
   = `https://askemall.com`) in the project settings.
4. Deploy. Then in Porkbun, point `askemall.com` at Vercel (add the domain
   in the Vercel project; Vercel shows the DNS records to add).

## Still needed before it can go live

- [ ] Free-tier API keys (Gemini, Groq, OpenRouter) — see above.
- [ ] Vercel deploy + DNS for askemall.com (Porkbun).
- [x] Stripe account + Pro/credits checkout — wired up Dec 2026
      (hosted Checkout, 7-day Pro trial, cookie entitlements; see
      "Payments (Stripe)" above). Sandbox-tested; going live is an
      env-var swap once the live products exist.
- [x] Privacy policy + terms — live at /privacy and /terms (plain-language
      template, Dec 6, 2026; linked from the homepage footer).
- [ ] Accounts + server-side quota if the cookie cap is abused.
- [ ] AdSense (or another ad slot) for the free tier, if wanted.
- [ ] askemall.ca: still unregistered — register it and redirect it to .com.

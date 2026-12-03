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
- [ ] Stripe account + Pro/credits checkout (the UI shows a "coming soon"
      notice today; no real payments are wired up).
- [ ] Privacy policy + terms (a template is fine for MVP).
- [ ] Accounts + server-side quota if the cookie cap is abused.
- [ ] AdSense (or another ad slot) for the free tier, if wanted.
- [ ] askemall.ca: still unregistered — register it and redirect it to .com.

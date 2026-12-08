# Deploying the landing page (margg.in, domain at GoDaddy)

The site is a server-rendered Express app (`server.js`), so it needs a Node host, not static hosting.
`vercel.json` is set up for Vercel.

## 1. Vercel project
1. Import `MyMargg/margg-landing-page` in Vercel. Framework: Other. Build: `npm run build`. Install comes from `vercel.json`.
2. Environment variables (Production):
   - `VITE_APP_ENV=production` (the forms then post to https://api.margg.xyz/service-core)
   - `NODE_ENV=production`
   - optional: `VITE_SENTRY_DSN`, `VITE_POSTHOG_KEY`, `VITE_POSTHOG_HOST`, `VITE_RELEASE`, `VITE_CONTENT_URL`, `INTRO_MODE`
3. `margg-observability` and other `github:MyMargg/...` dependencies: if those repos are private, give Vercel access
   (GitHub app access to the MyMargg org, or a read-only token in the install step).

## 2. Domain (GoDaddy → DNS → Manage DNS)
In Vercel → Project → Domains, add `margg.in` and `www.margg.in`, then at GoDaddy:

| Type | Name | Value |
|---|---|---|
| A | @ | 76.76.21.21 |
| CNAME | www | cname.vercel-dns.com |

Remove any other A/CNAME records for `@` and `www` (GoDaddy parking/forwarding). Vercel issues HTTPS
certificates automatically once DNS resolves (usually minutes, up to 48 h).

## 3. Before going live
- Merge and deploy the service-core PR (adds margg.in to CORS and the enquiry rate limit and emails).
- Emails are sent by lms-scripts: it must run with `SES_SENDING_ENABLED=true`, and SES must be out of sandbox
  for `admin@margg.in`.
- After deploy, submit each form once and check https://margg.in on a phone and a laptop.

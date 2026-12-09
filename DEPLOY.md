# Deploying margg.in on GoDaddy

The site is exported as static files (`dist/godaddy/`): real HTML for the home page and every course page, the
assets, and an `.htaccess` with the security headers. It runs on any GoDaddy **Web Hosting (cPanel)** plan.
Forms work without a backend (Google Sheet + EmailJS) until you switch them to service-core.

## One-time setup

### 1. GoDaddy hosting
1. GoDaddy → My Products → Web Hosting → **Manage** → **cPanel Admin**. If the plan asks for a primary domain,
   use `margg.in`.
2. cPanel → **FTP Accounts**: create one (or use the main account) with directory `public_html`.
   Note the FTP server (often `ftp.margg.in` or the server name cPanel shows), user and password.
3. cPanel → **SSL/TLS Status**: run AutoSSL for `margg.in` and `www.margg.in` (free certificate; needs step 2 of DNS
   done first, so come back after DNS).

### 2. DNS (margg.in's DNS is at Cloudflare, not GoDaddy)
In Cloudflare → margg.in → **DNS**:
| Type | Name | Content | Proxy |
|---|---|---|---|
| A | `@` | your GoDaddy hosting IP (cPanel → right sidebar, "Shared IP Address") | Proxied (orange) |
| CNAME | `www` | `margg.in` | Proxied (orange) |
Delete the old records that point to Vercel (`216.198.79.1`, `*.vercel-dns-*.com`), and remove margg.in from the old
Vercel project so it stops claiming the domain.

Cloudflare → **SSL/TLS** → mode **Full (strict)** (needs the AutoSSL certificate on GoDaddy; use **Full** until it is
issued). Never "Flexible": it causes redirect loops. Edge Certificates → **Always Use HTTPS: On**.

### 3. Forms and emails without a backend (content.json → `api`)
`submissionMode: "emailjs"` sends each enquiry to:
- the Google Sheet behind `googleSheets.scriptUrl` (tabs Learners / Instructors / Partners),
- the team, via the EmailJS templates `student` / `tutor` / `organisation`,
- the person, via `student_thanks` / `tutor_thanks` / `organisation_thanks`. Create these three in EmailJS:
  Email Templates → Create → "To Email" = `{{to_email}}`, "To Name" = `{{to_name}}`, subject from
  `docs/emailjs-templates/<kind>_thanks.subject.txt`, body = paste `docs/emailjs-templates/<kind>_thanks.html`
  (Edit Content → Code editor). Put each template ID into `content.json` and rebuild. Until then those emails are
  skipped and everything else still works.
EmailJS → Account → Security: add `margg.in` to the allowed origins so the public key works only from your site.

### 4. Your machine
```
brew install lftp
cp .env.deploy.example .env.deploy     # fill in the FTP host, user, password (never commit this file)
```

## Every deploy
```
git switch main && git pull
npm ci --legacy-peer-deps
npm run build:godaddy                  # production build + static export to dist/godaddy/
DRY_RUN=1 npm run deploy:godaddy       # optional: list what would upload
npm run deploy:godaddy                 # upload over FTPS to public_html
```
Then open https://margg.in with a hard refresh. Cloudflare caches assets; HTML is set to revalidate on every visit.
If a change doesn't show, Cloudflare → Caching → **Purge Everything**.

## Switching to the backend later
1. Deploy service-core with margg.in in CORS (already in the service-core PR) and lms-scripts with
   `SES_SENDING_ENABLED=true` so its thank-you emails go out.
2. In `content.json` set `api.submissionMode` to `"api"` (or set it in the remote content override, no rebuild
   needed), then `npm run build:godaddy && npm run deploy:godaddy`.
3. Turn off the EmailJS `*_thanks` templates so people don't get two emails.

## Alternative: Node host
`npm run build` + `server.js` still runs the server-rendered site on any Node host (Vercel prebuilt flow:
`vercel build --prod` then `vercel deploy --prebuilt --prod`). The static export is the recommended path for GoDaddy.

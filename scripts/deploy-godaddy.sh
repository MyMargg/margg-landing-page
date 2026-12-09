#!/usr/bin/env bash
# Upload the static export (dist/godaddy/) to GoDaddy cPanel hosting over FTPS.
# Credentials come from .env.deploy (gitignored, see .env.deploy.example); they are never echoed.
# Usage: npm run build:godaddy && npm run deploy:godaddy        (DRY_RUN=1 to list what would change)
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f .env.deploy ] || { echo "Missing .env.deploy — copy .env.deploy.example and fill it in."; exit 1; }
set -a; . ./.env.deploy; set +a
: "${GODADDY_FTP_HOST:?set in .env.deploy}" "${GODADDY_FTP_USER:?set in .env.deploy}" "${GODADDY_FTP_PASS:?set in .env.deploy}"
REMOTE_DIR="${GODADDY_REMOTE_DIR:-public_html}"

[ -f dist/godaddy/index.html ] && [ -f dist/godaddy/.htaccess ] || { echo "No build — run: npm run build:godaddy"; exit 1; }
command -v lftp >/dev/null || { echo "Install lftp first: brew install lftp"; exit 1; }

DRY=""; [ "${DRY_RUN:-0}" = "1" ] && DRY="--dry-run"
echo "Uploading dist/godaddy → ${GODADDY_FTP_HOST}:${REMOTE_DIR} ${DRY:+(dry run)}"

# FTPS (explicit TLS). Pages and assets first, .htaccess last so headers/rewrites switch over with the new files.
# No --delete: files already on the server that aren't part of the site (mail, .well-known, other folders) are kept.
lftp -u "${GODADDY_FTP_USER},${GODADDY_FTP_PASS}" "ftp://${GODADDY_FTP_HOST}" <<LFTP
set ftp:ssl-force true
set ftp:ssl-protect-data true
set ssl:verify-certificate ${GODADDY_VERIFY_CERT:-true}
set net:max-retries 3
set net:timeout 30
mirror --reverse --verbose --parallel=4 --only-newer --exclude-glob .htaccess ${DRY} dist/godaddy ${REMOTE_DIR}
put ${DRY:+--dry-run} -O ${REMOTE_DIR} dist/godaddy/.htaccess
bye
LFTP
echo "Done. Check https://${SITE_DOMAIN:-margg.in}/ (hard refresh)."

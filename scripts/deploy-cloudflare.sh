#!/usr/bin/env bash
# ============================================================================
# deploy-cloudflare.sh
# Deploy the static site to Cloudflare Pages using Wrangler.
#
# PREREQUISITES (one-time, by you):
#   1. Install Node.js 18+ and Wrangler:
#        npm install -g wrangler
#   2. Log in to Cloudflare:
#        wrangler login
#      (opens a browser; authorize access to your Cloudflare account)
#   3. Create a Cloudflare Pages project (one-time):
#        Option A — via dashboard:
#          https://dash.cloudflare.com → Workers & Pages → Create application
#          → Pages → "Upload assets" OR "Connect to Git"
#          → Project name: claimcraft (matches CF_PROJECT below)
#        Option B — let this script create it on first run
#          (wrangler will prompt you).
#
# USAGE:
#   cd thesis-gen
#   bash scripts/deploy-cloudflare.sh
#
#   # or with overrides:
#   CF_PROJECT="claimcraft" CF_BRANCH="main" \
#     bash scripts/deploy-cloudflare.sh
#
# NOTES:
#   - This is a pure static site. No build step is required.
#   - Every deploy creates a preview URL AND (if --branch matches production)
#     updates the production URL.
# ============================================================================

set -euo pipefail

# ---- CONFIG (override with env vars) ---------------------------------------
CF_PROJECT="${CF_PROJECT:-claimcraft}"
CF_BRANCH="${CF_BRANCH:-main}"
CF_COMMIT_MSG="${CF_COMMIT_MSG:-Deploy Claimcraft}"
PUBLISH_DIR="${PUBLISH_DIR:-.}"

# Optional: non-interactive auth for CI. If set, these override `wrangler login`.
#   CLOUDFLARE_API_TOKEN  — API token with "Cloudflare Pages: Edit" permission
#   CLOUDFLARE_ACCOUNT_ID — your Cloudflare account ID
# Get the token here: https://dash.cloudflare.com/profile/api-tokens
# (Use the "Edit Cloudflare Workers" template, or create a custom token with
#  Account → Cloudflare Pages → Edit permission.)

# ---- Pre-flight ------------------------------------------------------------
cd "$(dirname "$0")/.."

if ! command -v npx >/dev/null 2>&1; then
  echo "ERROR: Node.js/npx is not installed. Install Node 18+ first." >&2
  exit 1
fi

# Ensure Wrangler is available (use local if installed, otherwise npx to pin)
WRANGLER="npx --yes wrangler@latest"

# ---- Sanity-check publish dir ----------------------------------------------
if [[ ! -f "$PUBLISH_DIR/index.html" ]]; then
  echo "ERROR: $PUBLISH_DIR/index.html not found. Aborting." >&2
  exit 1
fi

# ---- Deploy ---------------------------------------------------------------
echo "→ Deploying $PUBLISH_DIR to Cloudflare Pages project '$CF_PROJECT' (branch: $CF_BRANCH)…"

$WRANGLER pages deploy "$PUBLISH_DIR" \
  --project-name="$CF_PROJECT" \
  --branch="$CF_BRANCH" \
  --commit-message="$CF_COMMIT_MSG"

echo
echo "✓ Deploy complete."
echo "  • Preview URL: printed above by Wrangler."
echo "  • Production URL (if CF_BRANCH matches production branch):"
echo "      https://$CF_PROJECT.pages.dev"

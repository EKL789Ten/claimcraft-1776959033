#!/usr/bin/env bash
# ============================================================================
# push-to-github.sh
# One-shot script: initialize git (if needed), commit, and push to GitHub.
#
# FIRST-TIME SETUP (run once, by you, in GitHub):
#   1. Create an empty repo: https://github.com/new
#      - Name: claimcraft (or whatever you prefer)
#      - Do NOT initialize with a README, .gitignore, or license
#   2. Copy the repo URL (HTTPS or SSH), e.g.
#        https://github.com/<YOUR-GH-USER>/claimcraft.git
#        git@github.com:<YOUR-GH-USER>/claimcraft.git
#   3. Set the REPO_URL env var or edit the placeholder below.
#
# USAGE:
#   cd thesis-gen
#   # first time:
#   REPO_URL="https://github.com/<YOUR-GH-USER>/claimcraft.git" \
#   COMMIT_MSG="Initial commit" \
#     bash scripts/push-to-github.sh
#
#   # subsequent pushes:
#   COMMIT_MSG="Refine arguability filter" bash scripts/push-to-github.sh
# ============================================================================

set -euo pipefail

# ---- CONFIG (override with env vars) ---------------------------------------
REPO_URL="${REPO_URL:-<REPLACE_WITH_YOUR_GITHUB_REPO_URL>}"
BRANCH="${BRANCH:-main}"
COMMIT_MSG="${COMMIT_MSG:-Update Claimcraft site}"
REMOTE_NAME="${REMOTE_NAME:-origin}"

# ---- Pre-flight ------------------------------------------------------------
if ! command -v git >/dev/null 2>&1; then
  echo "ERROR: git is not installed." >&2
  exit 1
fi

cd "$(dirname "$0")/.."

if [[ "$REPO_URL" == "<REPLACE_WITH_YOUR_GITHUB_REPO_URL>" ]]; then
  echo "ERROR: Set REPO_URL env var or edit scripts/push-to-github.sh." >&2
  echo "       Example: REPO_URL=\"https://github.com/you/claimcraft.git\" bash scripts/push-to-github.sh" >&2
  exit 1
fi

# ---- Init if needed --------------------------------------------------------
if [[ ! -d .git ]]; then
  echo "→ Initializing git repository…"
  git init -b "$BRANCH"
fi

# Ensure we are on the target branch
current_branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "$BRANCH")"
if [[ "$current_branch" != "$BRANCH" ]]; then
  if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
    git checkout "$BRANCH"
  else
    git checkout -b "$BRANCH"
  fi
fi

# ---- Configure remote ------------------------------------------------------
if git remote get-url "$REMOTE_NAME" >/dev/null 2>&1; then
  existing="$(git remote get-url "$REMOTE_NAME")"
  if [[ "$existing" != "$REPO_URL" ]]; then
    echo "→ Updating remote '$REMOTE_NAME': $existing → $REPO_URL"
    git remote set-url "$REMOTE_NAME" "$REPO_URL"
  fi
else
  echo "→ Adding remote '$REMOTE_NAME' → $REPO_URL"
  git remote add "$REMOTE_NAME" "$REPO_URL"
fi

# ---- Stage + commit --------------------------------------------------------
git add -A
if git diff --cached --quiet; then
  echo "→ No staged changes; nothing to commit."
else
  echo "→ Committing: \"$COMMIT_MSG\""
  git commit -m "$COMMIT_MSG"
fi

# ---- Push ------------------------------------------------------------------
echo "→ Pushing to $REMOTE_NAME/$BRANCH…"
git push -u "$REMOTE_NAME" "$BRANCH"

echo
echo "✓ Done. Repo pushed to $REPO_URL"

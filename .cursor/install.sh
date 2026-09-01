#!/usr/bin/env bash
# Idempotent dependency bootstrap for the Test Project Cloud Agent environment.
#
# The main branch is currently a static web project with no dependency manifest,
# so this script is a no-op today. It is written defensively so that the correct
# install command runs automatically if a JavaScript or Python manifest is added
# later, without needing to update the environment configuration.
set -euo pipefail

cd "$(git rev-parse --show-toplevel 2>/dev/null || echo .)"

if [[ -f package.json ]]; then
  echo "[install] Detected package.json — installing Node dependencies."
  if [[ -f package-lock.json ]]; then
    npm ci
  elif [[ -f pnpm-lock.yaml ]]; then
    corepack enable && corepack prepare pnpm@latest --activate && pnpm install --frozen-lockfile
  elif [[ -f yarn.lock ]]; then
    corepack enable && yarn install --frozen-lockfile
  else
    npm install
  fi
elif [[ -f requirements.txt ]]; then
  echo "[install] Detected requirements.txt — installing Python dependencies."
  python3 -m pip install --upgrade pip
  python3 -m pip install -r requirements.txt
elif [[ -f go.mod ]]; then
  echo "[install] Detected go.mod — downloading Go modules."
  go mod download
else
  echo "[install] No dependency manifest found — nothing to install (static site)."
fi

echo "[install] Done."

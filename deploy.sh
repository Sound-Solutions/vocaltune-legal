#!/bin/zsh
# Publishes site/ to Cloudflare Pages (vocaltune.soundsolutions.cc).
cd "${0:A:h}" && npx wrangler pages deploy site --project-name vocaltune --branch main --commit-dirty=true

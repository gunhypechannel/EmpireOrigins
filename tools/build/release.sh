#!/bin/bash
# Release Empire Origins vN: bash tools/build/release.sh N "message". Rebuilds (WIRES from build.sh), bumps the service-worker
# cache to eo-vN and version.txt to vN+1, commits with the trailers and pushes main (GitHub Pages serves it).
# The claude.ai copy is updated separately (publish index.html to the Empire Origins artifact; its art files stay).
set -e
cd "$(dirname "$0")/../.."
bash tools/build/build.sh | tail -1
grep -q "const l=\"v$1\"" index.html || { echo "index.html is not v$1"; exit 1; }
sed -i "s/const V=\"eo-v[0-9]*\";/const V=\"eo-v$1\";/" sw.js; echo "v$(( $1 + 1 ))" > version.txt
git add index.html sw.js version.txt tools BRIDGE_UDF.md .gitignore
git commit -qm "v$1: $2

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01BFRotjCsLDmjNZsDZ18NhA"
git push -q origin HEAD 2>&1 | grep -v "moved\|new location" || true
git log --oneline -1

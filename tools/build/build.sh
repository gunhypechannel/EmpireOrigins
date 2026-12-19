#!/bin/bash
# Rebuild Empire Origins: the v145 release (commit 4446fa7, the last build from the old modular pipeline) plus every patch in
# WIRES, in order. Each patch is tools/patches/pNNN.py (string edits + new modules from tools/src). Writes index.html, checks
# every inline <script> parses, and writes tools/test/t.html (the same page with window.__E = eval) for the headless tests.
set -e
cd "$(dirname "$0")/../.."
git show 4446fa7:index.html > index.html
for n in ${WIRES:-146 147 148 149 150 151 152 153 154 155 156 157 158 159 160 161 162 163 164 165 166 167 168 169 170 171 172 173 174 175 176 177}; do python3 tools/patches/p${n}.py index.html || { echo "PATCH p${n} FAILED"; exit 1; }; done
python3 tools/build/check.py index.html

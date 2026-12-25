#!/usr/bin/env bash
# Testes offline: servidores temporários só em 127.0.0.1, portas livres, nada de rede externa nem de segredo.
# Uso: CHROME=/caminho/do/chrome bash estudio/teste/ci.sh   (precisa de `npm ci` antes)
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$REPO"
: "${CHROME:?defina CHROME com o executável do Chrome}"
TMP="$(mktemp -d)"; PIDS=()
trap 'for p in "${PIDS[@]:-}"; do [ -n "$p" ] && kill "$p" 2>/dev/null || true; done; rm -rf "$TMP"' EXIT
livre() { python3 -c 'import socket;s=socket.socket();s.bind(("127.0.0.1",0));print(s.getsockname()[1])'; }
git ls-files -z | xargs -0 du -k 2>/dev/null | awk '$1>8192{print "arquivo grande demais (>8 MB):",$2; bad=1} END{exit bad}'
# a origem do site precisa ser 127.0.0.1:8792 (é a origem que o adaptador aceita por padrão)
python3 -m http.server 8792 --bind 127.0.0.1 -d "$REPO" >"$TMP/site.log" 2>&1 & PIDS+=($!)
BKP=8793
ESTUDIO_JOBS="$TMP/jobs" python3 estudio/adaptador/servidor.py servir --porta "$BKP" >"$TMP/bk.log" 2>&1 & PIDS+=($!)
sleep 1.5
export SITE=http://127.0.0.1:8792 BK=http://127.0.0.1:$BKP JOBS="$TMP/jobs" REPO CHROME CAP="$TMP/cap"
mkdir -p "$TMP/cap"
node estudio/teste/site.mjs
node estudio/teste/e2e.mjs
echo "CI local: tudo certo"

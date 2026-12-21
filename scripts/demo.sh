#!/usr/bin/env bash
# Levanta el demo en local (todo simulado, sin Supabase ni Mercado Pago).
# Uso: scripts/demo.sh [vaquero|brasa|grano|dulce|all]   (por defecto: all)
#   vaquero → http://localhost:3100   brasa → :3101   grano → :3102   dulce → :3103
set -euo pipefail
cd "$(dirname "$0")/.."
port_of() { case "$1" in vaquero) echo 3100;; brasa) echo 3101;; grano) echo 3102;; dulce) echo 3103;; *) echo "piel desconocida: $1" >&2; exit 1;; esac; }
targets=("${1:-all}")
[ "${targets[0]}" = "all" ] && targets=(vaquero brasa grano dulce)
mkdir -p .demo-logs
for skin in "${targets[@]}"; do
  port=$(port_of "$skin")
  lsof -ti tcp:"$port" | xargs kill 2>/dev/null || true
  export NEXT_PUBLIC_DEMO_MODE=1 DEMO_SKIN="$skin" DEMO_DISTDIR=".next-demo-$skin"
  echo "→ construyendo ${skin}..."
  npx next build > ".demo-logs/build-$skin.log" 2>&1 || { tail -20 ".demo-logs/build-$skin.log"; exit 1; }
  nohup npx next start -p "$port" > ".demo-logs/$skin.log" 2>&1 &
  echo "  $skin listo en http://localhost:$port"
done

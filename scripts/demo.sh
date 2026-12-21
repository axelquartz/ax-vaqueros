#!/usr/bin/env bash
# Levanta el demo completo en local, igual que el sitio publicado (todo simulado, sin Supabase ni Mercado Pago).
# Uso: scripts/demo.sh [all|vaquero|brasa|grano|dulce]   (por defecto: all)
#   http://localhost:3100        → demo de alitas (raíz)
#   http://localhost:3100/g/brasa|grano|dulce → hamburguesas, café y postres (cada giro se compila aparte con su prefijo)
# Internamente: alitas :3110, brasa :3111, grano :3112, dulce :3113 y una puerta de entrada :3100.
set -euo pipefail
cd "$(dirname "$0")/.."
port_of() { case "$1" in vaquero) echo 3110;; brasa) echo 3111;; grano) echo 3112;; dulce) echo 3113;; *) echo "piel desconocida: $1" >&2; exit 1;; esac; }
targets=("${1:-all}")
[ "${targets[0]}" = "all" ] && targets=(vaquero brasa grano dulce)
mkdir -p .demo-logs
for skin in "${targets[@]}"; do
  port=$(port_of "$skin")
  lsof -ti tcp:"$port" | xargs kill 2>/dev/null || true
  export NEXT_PUBLIC_DEMO_MODE=1 DEMO_SKIN="$skin" DEMO_DISTDIR=".next-demo-$skin"
  if [ "$skin" = "vaquero" ]; then export DEMO_BASEPATH=""; else export DEMO_BASEPATH="/g/$skin"; fi
  echo "→ construyendo ${skin}..."
  npx next build > ".demo-logs/build-$skin.log" 2>&1 || { tail -20 ".demo-logs/build-$skin.log"; exit 1; }
  nohup npx next start -p "$port" > ".demo-logs/$skin.log" 2>&1 &
  echo "  $skin listo (puerto $port)"
done
lsof -ti tcp:3100 | xargs kill 2>/dev/null || true
nohup node scripts/demo-gateway.mjs 3100 > .demo-logs/gateway.log 2>&1 &
echo "Demo en http://localhost:3100  (giros: /g/brasa, /g/grano, /g/dulce)"

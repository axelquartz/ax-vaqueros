#!/usr/bin/env bash
# Publica la tienda de muestra Ax Joyas en https://joyas.axrobles.com (sitio de Netlify APARTE: ax-joyas-muestra).
#
# Un solo deploy de producción (~15 créditos de Netlify). No toca la tienda de Vaquero's ni el sitio de demos, y no usa ningún repositorio conectado:
# el sitio no se despliega solo con los push.
#
# Cómo funciona: clona la rama (por defecto joyas-sitio, que une main con las fotos y la ficha nueva) en una carpeta limpia FUERA de la carpeta .claude,
# la compila con NEXT_PUBLIC_SOLO_JOYAS=1 (la portada es la tienda y las rutas de restaurante regresan a ella) y la sube.
#
# Antes de correrlo por primera vez: el DNS de axrobles.com está en Namecheap, así que ahí hay que crear el registro
#   CNAME   Host: joyas   Valor: ax-joyas-muestra.netlify.app.
# (el certificado HTTPS lo emite Netlify solo cuando el registro ya resuelve).
#
# Uso:  scripts/deploy-joyas.sh [rama]      (requiere netlify CLI con sesión iniciada)
set -euo pipefail

SITE_ID=e97b7fdd-4abf-4dcf-88a5-5e2ca7b974f4
RAMA="${1:-joyas-sitio}"
DIR=${TMPDIR:-/tmp}/deploy-joyas-src

echo "1/3 Clon limpio de $RAMA en $DIR"
rm -rf "$DIR"
git clone -q --branch "$RAMA" --single-branch /Users/axelquartz/repos/ax-vaqueros-demos "$DIR"   # clon LOCAL: sin push
cd "$DIR"
echo "   commit: $(git rev-parse --short HEAD)"
npm ci --silent

echo "2/3 Confirmación"
read -r -p "   ¿Publicar $(git rev-parse --short HEAD) en joyas.axrobles.com (un deploy de producción, ~15 créditos)? [s/N] " ok
[ "$ok" = "s" ] || { echo "Cancelado: nada se publicó."; exit 1; }

echo "3/3 Compilar y publicar (producción)"
env -u DEMOS_SUPABASE_URL -u DEMOS_SUPABASE_SECRET_KEY \
  NEXT_PUBLIC_DEMO_MODE=1 DEMO_SKIN=base NEXT_PUBLIC_SOLO_JOYAS=1 \
  netlify deploy --prod --site "$SITE_ID" --message "Ax Joyas, tienda de muestra ($(git rev-parse --short HEAD))"
echo "Listo: https://joyas.axrobles.com  (y https://ax-joyas-muestra.netlify.app)"

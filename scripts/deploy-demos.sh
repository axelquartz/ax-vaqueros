#!/usr/bin/env bash
# Publica el sitio de demos (ax-demos-axrobles) con los cuatro giros en el MISMO sitio de Netlify.
#
# Cómo funciona: cada giro se compila con su prefijo (/g/brasa, /g/grano, /g/dulce, /g/jukino, /g/petacon, /g/monchoso, /g/base) y se sube como un deploy con alias
# del mismo sitio (https://<giro>--ax-demos-axrobles.netlify.app). Luego el deploy de producción (alitas + /d/<clave> de
# prospectos) lleva reglas que reenvían /g/<giro>/* al deploy de ese giro, así que todo se ve bajo un solo dominio.
#
# IMPORTANTE (lecciones de un despliegue anterior):
#   * Se despliega desde un clon limpio FUERA de la carpeta .claude (si no, la función del servidor sale sin run-config.json y el sitio da 502).
#   * El deploy de producción va con --prod (las variables secretas del sitio solo existen en el contexto de producción).
#   * Antes de producción se prueba un borrador del deploy principal (paso 3) para confirmar que el reenvío funciona.
#
# Uso:  scripts/deploy-demos.sh [rama]      (por defecto demos-express; requiere netlify CLI con sesión iniciada)
set -euo pipefail

SITE_ID=3987a6aa-d385-4e5e-b08f-89677313be9c
SITE=ax-demos-axrobles
RAMA="${1:-demos-express}"
GIROS=(brasa grano dulce jukino petacon monchoso base)
DIR=${TMPDIR:-/tmp}/deploy-demos-src

echo "1/4 Clon limpio de $RAMA en $DIR"
rm -rf "$DIR"
git clone -q --branch "$RAMA" --single-branch "$(git -C "$(dirname "$0")/.." remote get-url origin)" "$DIR"
cd "$DIR"
npm ci --silent

echo "2/4 Un deploy con alias por giro (mismo sitio, no son producción)"
for g in "${GIROS[@]}"; do
  NEXT_PUBLIC_DEMO_MODE=1 DEMO_SKIN="$g" DEMO_BASEPATH="/g/$g" \
    netlify deploy --site "$SITE_ID" --alias "$g" --message "Giro $g ($(git rev-parse --short HEAD))"
done

echo "3/4 Reglas de reenvío /g/<giro>/* → deploy de cada giro"
for g in "${GIROS[@]}"; do
  cat >> netlify.toml <<TOML

[[redirects]]
  from = "/g/$g"
  to = "https://$g--$SITE.netlify.app/g/$g"
  status = 200
  force = true

[[redirects]]
  from = "/g/$g/*"
  to = "https://$g--$SITE.netlify.app/g/$g/:splat"
  status = 200
  force = true
TOML
done
echo "   Borrador del deploy principal para probar el reenvío antes de tocar producción..."
NEXT_PUBLIC_DEMO_MODE=1 netlify deploy --site "$SITE_ID" --message "Borrador demos + giros"
read -r -p "   Revisa la dirección del borrador (/g/brasa, /g/grano, /g/dulce, /g/jukino, /g/petacon, /g/monchoso). ¿Publicar en producción? [s/N] " ok
[ "$ok" = "s" ] || { echo "Cancelado: producción no se tocó."; exit 1; }

echo "4/4 Producción"
NEXT_PUBLIC_DEMO_MODE=1 netlify deploy --prod --site "$SITE_ID" --message "Demos con giros en el mismo sitio ($(git rev-parse --short HEAD))"
echo "Listo: https://$SITE.netlify.app  ·  /g/brasa  ·  /g/grano  ·  /g/dulce"

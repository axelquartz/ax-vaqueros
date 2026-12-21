# Sitio de demos (sitio separado del real)

Mismo código que el sitio real; se comporta como demo solo con `NEXT_PUBLIC_DEMO_MODE=1` en el build del sitio de demos.
**Nunca** definir esa variable en el sitio real.

El demo es **autocontenido y simulado**: sin Mercado Pago (pago simulado), sin Supabase (los pedidos viven en el navegador de cada
visitante), direcciones de ejemplo, GPS del repartidor simulado, panel y repartidor abiertos desde la cinta superior y un historial de
pedidos de ejemplo para que las estadísticas tengan datos. El menú usa **fotos de muestra generadas con IA** (`public/images/muestra`,
ver `CREDITOS.md`) con la etiqueta "Foto de muestra" y el aviso "Menú y fotos de muestra".

## Giros (hamburguesas, café, postres) en el mismo sitio
`DEMO_SKIN=brasa|grano|dulce` (en tiempo de build) cambia marca, menú y pedidos de ejemplo (`src/data/skins/<giro>`); por defecto (`vaquero`)
solo cambia el menú: fotos de muestra. Cada giro se compila con su prefijo (`DEMO_BASEPATH=/g/<giro>`) y el sitio de demos lo sirve bajo
`/g/<giro>` (reenvío a un deploy con alias del mismo sitio). La cinta del demo trae el selector de giro. Los pedidos de cada giro se guardan
por separado en el navegador (llaves `ax_orders_v4:<giro>`).

- Local: `scripts/demo.sh all` → http://localhost:3100 (alitas) y `/g/brasa`, `/g/grano`, `/g/dulce`.
- Publicar: `scripts/deploy-demos.sh` (clon limpio, deploys con alias, borrador de prueba y producción con confirmación).

# Sitio de demos por prospecto (ruta `/d/<clave>`)

Un solo sitio demo para todos los prospectos: la marca (logo, color, nombre) y los datos (historia, qué vende, dirección, horario, fotos) se leen al abrir la liga `/d/<clave>`, sin compilar nada por prospecto.

**No usa un proyecto de Supabase propio ni cuentas de demo.** Los pedidos del demo se guardan en el navegador (el sitio funciona sin Supabase) y el panel se abre sin cuentas. Lo único que lee es la tabla `demos_publicados` del proyecto de AxOps, con una llave secreta que solo vive en el servidor.

## Variables en Netlify (sitio de demos)
| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_DEMO_MODE` | `1` (hay que volver a publicar tras cambiarla: se incrusta al compilar) |
| `DEMOS_SUPABASE_URL` | URL del proyecto de Supabase de AxOps |
| `DEMOS_SUPABASE_SECRET_KEY` | llave secreta (`sb_secret_…`) de ese mismo proyecto. Solo en Netlify, marcada como secreta, nunca en el chat ni en el código |

**No** definir `NEXT_PUBLIC_SUPABASE_URL` ni `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en este sitio: haría que la app intente usar Supabase para pedidos y cuentas.

## Tabla (migración 0006 de AxOps)
`demos_publicados(clave, prospect_id, paquete jsonb, expira, activo, abierto_veces, abierto_ultimo)`. AxOps la escribe al "Publicar demo"; este sitio lee los demos activos y vigentes y cuenta las aperturas. El formato del paquete (`v: 1`) es un contrato con AxOps (`lib/demoPublicar.ts`) y se valida en `src/lib/demoPaquete.ts`.

## Seguridad
- La liga lleva una clave de 20 caracteres al azar; una clave inválida ni siquiera consulta la base.
- Vence a los 30 días y se puede retirar desde AxOps.
- Todo lo que llega se valida y se recorta (color, logo PNG/JPEG/WebP, fotos https, textos); el SVG no se acepta.
- En el sitio real (sin modo demo) las rutas `/d/...` y `/api/demo/logo` no existen.

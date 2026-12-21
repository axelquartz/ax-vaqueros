# Versión demo (sitio separado del real)

Mismo código que el sitio real; se comporta como demo solo con `NEXT_PUBLIC_DEMO_MODE=1`
en el build del sitio demo. **Nunca** definir esa variable en el sitio real.

## Montaje (una vez)
1. Proyecto Supabase NUEVO (no el de producción). Correr `supabase/migrations/0001…0011` en el SQL Editor.
2. En Authentication → Users crear dos usuarios (admin y repartidor demo). Luego, en SQL Editor:
   `insert into public.staff (user_id, name, role) values ('<uuid-admin>','Demo Admin','admin'),('<uuid-rider>','Demo Repartidor','rider');`
3. Correr `supabase/demo/seed.sql` (cambia el uuid del repartidor al inicio).
4. Credenciales de PRUEBA de Mercado Pago (cuenta de prueba, token `TEST-…`).
5. Sitio Netlify aparte con estas variables:

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_DEMO_MODE` | `1` |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_SECRET_KEY` | del proyecto demo |
| `MERCADOPAGO_ACCESS_TOKEN` | `TEST-…` (si no empieza con TEST-, el demo simula el pago) |
| `NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY` | `TEST-…` |
| `NEXT_PUBLIC_DEMO_ADMIN_EMAIL` / `_PASSWORD`, `NEXT_PUBLIC_DEMO_RIDER_EMAIL` / `_PASSWORD` | cuentas demo |

Tarjeta de prueba: Mastercard 5474 9254 3267 0366, 11/30, CVV 123, titular `APRO` (aprobada).

## Qué cambia en modo demo
- Siempre abierto (ignora el horario).
- Botones "Entrar como administrador/repartidor" en `/admin/login` (cuentas del proyecto demo).
- Cinta con la tarjeta de prueba, sin indexar en buscadores.
- Candado: sin token `TEST-…` no se cobra (pago simulado).

---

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

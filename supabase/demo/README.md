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

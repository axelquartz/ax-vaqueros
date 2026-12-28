/**
 * Cada lunes a las 9:00 (hora de Guadalajara) le pide a la tienda que mande el resumen de la semana al equipo.
 * No lleva lógica: solo llama a /api/cron/resumen-semanal con el secreto de la tienda. En un sitio sin las funciones nuevas
 * (NEXT_PUBLIC_FUNCIONES_NUEVAS distinto de 1) termina de inmediato sin hacer nada, y esa ruta además responde 404.
 */
export default async () => {
  if (process.env.NEXT_PUBLIC_FUNCIONES_NUEVAS !== '1' || !process.env.CRON_SECRET) return new Response('desactivado')
  const base = process.env.URL
  if (!base) return new Response('sin URL del sitio', { status: 500 })
  const r = await fetch(`${base}/api/cron/resumen-semanal`, { method: 'POST', headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } })
  return new Response(await r.text(), { status: r.status })
}

// 15:00 UTC = 9:00 en Guadalajara (sin horario de verano)
export const config = { schedule: '0 15 * * 1' }

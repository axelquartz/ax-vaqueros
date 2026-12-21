import { DEMO_TEST_CARD, IS_DEMO } from '@/lib/demo'
import { isSupabaseConfigured } from '@/lib/supabase/config'

/** Cinta de la versión demo: avisa que no se cobra y da la tarjeta de prueba */
export function DemoBanner() {
  if (!IS_DEMO) return null
  // Sin Supabase (sitio de demos): el panel se abre directo, sin pantalla de acceso
  const panel = isSupabaseConfigured() ? '/admin/login' : '/admin'
  const repartidor = isSupabaseConfigured() ? '/admin/login' : '/repartidor'
  return (
    <div role="note" className="bg-accent/15 border-b border-accent/30 text-foreground text-xs px-4 py-2 text-center">
      <strong>Versión demo</strong> · no se cobra nada. Tarjeta de prueba: {DEMO_TEST_CARD.brand}{' '}
      <span className="font-mono">{DEMO_TEST_CARD.number}</span> · {DEMO_TEST_CARD.expiry} · CVV {DEMO_TEST_CARD.cvv} · titular{' '}
      <span className="font-mono">{DEMO_TEST_CARD.holder}</span> ·{' '}
      <a href={panel} className="underline">Panel</a> · <a href={repartidor} className="underline">Repartidor</a>
    </div>
  )
}

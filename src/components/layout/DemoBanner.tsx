import { DEMO_TEST_CARD, IS_DEMO } from '@/lib/demo'

/** Cinta de la versión demo: avisa que no se cobra y da la tarjeta de prueba */
export function DemoBanner() {
  if (!IS_DEMO) return null
  return (
    <div role="note" className="bg-accent/15 border-b border-accent/30 text-foreground text-xs px-4 py-2 text-center">
      <strong>Versión demo</strong> · no se cobra nada. Tarjeta de prueba: {DEMO_TEST_CARD.brand}{' '}
      <span className="font-mono">{DEMO_TEST_CARD.number}</span> · {DEMO_TEST_CARD.expiry} · CVV {DEMO_TEST_CARD.cvv} · titular{' '}
      <span className="font-mono">{DEMO_TEST_CARD.holder}</span> ·{' '}
      <a href="/admin/login" className="underline">Panel</a> · <a href="/admin/login" className="underline">Repartidor</a>
    </div>
  )
}

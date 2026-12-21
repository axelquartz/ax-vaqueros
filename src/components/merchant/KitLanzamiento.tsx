'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import QRCode from 'qrcode'
import { useNegocio } from '@/lib/demoCliente'
import marcaJson from '@/data/brand.json'
import { Logo } from '@/components/brand/Logo'
import { codigoCuponValido, type Marca } from '@/lib/brand'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { getBrowserSupabase } from '@/lib/supabase/browser'

const marca = marcaJson as Marca
const { codigo, descuentoPct } = marca.kit.cupon
type Pieza = 'cartel' | 'stickers' | null
type EstadoCupon = 'revisando' | 'existe' | 'falta' | 'creando' | 'error' | 'sin-base'

/**
 * Kit de lanzamiento: todo lo que el restaurante necesita para pasar a sus clientes a su propio link,
 * generado con su nombre, su logo, su color y su dirección. Nada se manda solo: el dueño imprime,
 * copia o comparte cuando quiere.
 */
export function KitLanzamiento() {
  const business = useNegocio()
  const origin = useSyncExternalStore(() => () => {}, () => window.location.origin, () => '')
  const url = origin ? `${origin}/?ref=kit` : ''
  const corta = origin.replace(/^https?:\/\//, '')
  const [svg, setSvg] = useState('')
  const [imprimir, setImprimir] = useState<Pieza>(null)
  const [copiado, setCopiado] = useState(false)
  const [cupon, setCupon] = useState<EstadoCupon>(isSupabaseConfigured() && codigoCuponValido(codigo) ? 'revisando' : 'sin-base')

  const mensaje =
    `¡Ya puedes pedir ${business.name} directo desde nuestro propio menú! ` +
    `Eliges, pagas con tarjeta y listo: ${corta || 'tu-sitio.com'}` +
    (cupon === 'existe' ? ` Con el cupón ${codigo} tienes ${descuentoPct}% de descuento.` : '') +
    ' ¡Gracias por pedirnos directo!'

  useEffect(() => {
    if (!url) return
    let cancelado = false
    QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#111111', light: '#ffffff' } })
      .then(s => { if (!cancelado) setSvg(s) })
      .catch(() => {})
    return () => { cancelado = true }
  }, [url])

  useEffect(() => {
    if (cupon !== 'revisando') return
    getBrowserSupabase().from('promotions').select('id').eq('code', codigo).limit(1)
      .then(({ data, error }) => setCupon(error ? 'error' : data && data.length ? 'existe' : 'falta'))
  }, [cupon])

  useEffect(() => {
    if (!imprimir) return
    const t = setTimeout(() => { window.print(); setImprimir(null) }, 50)
    return () => clearTimeout(t)
  }, [imprimir])

  async function crearCupon() {
    setCupon('creando')
    const { error } = await getBrowserSupabase().from('promotions').insert({
      name: 'Pide directo', kind: 'percent', value: descuentoPct, scope: 'order', target: null, code: codigo,
      min_subtotal: 0, days: null, start_time: null, end_time: null, starts_on: null, ends_on: null, max_uses: null,
    })
    setCupon(error ? (error.code === '23505' ? 'existe' : 'error') : 'existe')
  }

  async function copiar() {
    try { await navigator.clipboard.writeText(mensaje); setCopiado(true); setTimeout(() => setCopiado(false), 2000) } catch {}
  }

  const qr = (clase: string) => svg
    ? <div role="img" aria-label="Código QR de tu menú" className={`mx-auto aspect-square [&>svg]:size-full ${clase}`} dangerouslySetInnerHTML={{ __html: svg }} />
    : <div className={`mx-auto aspect-square rounded-lg bg-neutral-100 ${clase}`} />
  const fondoLogo = 'rounded-xl bg-[#14100D] px-4 py-3'

  const cartel = (
    <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl bg-white text-center text-neutral-900 shadow-lg print:max-w-none print:rounded-none print:shadow-none">
      <div className="bg-brand px-6 py-5"><div className={`inline-block ${fondoLogo}`}><Logo variant="long" className="h-8 max-w-[14rem]" /></div></div>
      <div className="px-6 pb-6 pt-5">
        <p className="font-display text-3xl font-bold leading-none">Pide directo</p>
        <p className="mt-2 text-sm text-neutral-600">Escanea, elige y paga desde tu celular.</p>
        {qr('mt-4 w-full max-w-[15rem]')}
        <p className="mt-3 text-xs text-neutral-500 break-all">{corta}</p>
        {cupon === 'existe' && <p className="mt-4 rounded-lg border-2 border-dashed border-neutral-300 px-3 py-2 text-sm">Cupón <b>{codigo}</b>: {descuentoPct}% de descuento</p>}
      </div>
    </div>
  )

  const stickers = (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 print:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="rounded-xl border border-neutral-200 bg-white p-3 text-center text-neutral-900">
          <p className="font-display text-lg font-bold leading-none">{business.name}</p>
          <p className="mt-1 text-[11px] text-neutral-600">La próxima vez, pide directo</p>
          {qr('mt-2 w-full max-w-[7rem]')}
          {cupon === 'existe' && <p className="mt-1 text-[11px]">Cupón <b>{codigo}</b></p>}
        </div>
      ))}
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-10">
      <div className={imprimir ? 'hidden' : 'print:hidden'}>
        <h1 className="font-display text-[1.625rem] font-bold leading-none text-foreground">Kit de lanzamiento</h1>
        <p className="text-muted text-sm mt-1.5">Todo para que tus clientes de siempre te pidan directo: un cupón, un cartel, stickers para el empaque y un mensaje para mandarles. Ya va con tu nombre, tu logo y tu dirección.</p>
      </div>

      <section className={imprimir ? 'hidden' : 'space-y-3 print:hidden'}>
        <h2 className="text-lg font-semibold text-foreground">1. Cupón de “pide directo”</h2>
        {cupon === 'sin-base' && <p className="text-sm text-muted">El cupón se crea cuando tu tienda esté conectada a su base de datos.</p>}
        {cupon === 'revisando' && <p className="text-sm text-muted">Revisando tus cupones…</p>}
        {cupon === 'existe' && <p className="text-sm text-secondary">Listo: <b className="text-foreground">{codigo}</b> da {descuentoPct}% de descuento en el pedido. Lo puedes pausar o cambiar en Promos.</p>}
        {(cupon === 'falta' || cupon === 'creando') && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-secondary">Un descuento de {descuentoPct}% con el código <b className="text-foreground">{codigo}</b> le da a tus clientes una razón para pedir directo.</p>
            <button type="button" disabled={cupon === 'creando'} onClick={() => void crearCupon()} className="min-h-11 rounded-lg bg-brand px-4 text-inverse font-semibold disabled:opacity-50">
              {cupon === 'creando' ? 'Creando…' : `Crear cupón ${codigo}`}
            </button>
          </div>
        )}
        {cupon === 'error' && <p role="alert" className="text-sm text-error">No pude revisar o crear el cupón. Puedes hacerlo a mano en Promos.</p>}
      </section>

      <section className={imprimir === 'stickers' ? 'hidden' : imprimir === 'cartel' ? '' : 'space-y-3'}>
        <h2 className={imprimir ? 'hidden' : 'text-lg font-semibold text-foreground print:hidden'}>2. Cartel para mostrador y mesas</h2>
        {cartel}
        <button type="button" disabled={!svg} onClick={() => setImprimir('cartel')} className={imprimir ? 'hidden' : 'w-full min-h-12 rounded-lg border border-border text-foreground font-medium hover:bg-overlay disabled:opacity-50 print:hidden'}>Imprimir cartel</button>
      </section>

      <section className={imprimir === 'cartel' ? 'hidden' : imprimir === 'stickers' ? '' : 'space-y-3'}>
        <h2 className={imprimir ? 'hidden' : 'text-lg font-semibold text-foreground print:hidden'}>3. Stickers para el empaque</h2>
        {stickers}
        <button type="button" disabled={!svg} onClick={() => setImprimir('stickers')} className={imprimir ? 'hidden' : 'w-full min-h-12 rounded-lg border border-border text-foreground font-medium hover:bg-overlay disabled:opacity-50 print:hidden'}>Imprimir stickers</button>
      </section>

      <section className={imprimir ? 'hidden' : 'space-y-3 print:hidden'}>
        <h2 className="text-lg font-semibold text-foreground">4. Mensaje para tus clientes</h2>
        <p className="text-sm text-muted">Mándalo a quienes ya te piden por WhatsApp o publícalo en tus redes. Tú decides a quién y cuándo.</p>
        <p className="rounded-xl border border-border bg-elevated p-4 text-sm text-foreground">{mensaje}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => void copiar()} className="flex-1 min-h-12 rounded-lg bg-brand px-4 text-inverse font-semibold">{copiado ? 'Copiado' : 'Copiar mensaje'}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer" className="flex-1 min-h-12 inline-flex items-center justify-center rounded-lg border border-border px-4 text-foreground font-medium hover:bg-overlay">Compartir por WhatsApp</a>
        </div>
      </section>
    </div>
  )
}

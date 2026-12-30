'use client'

import Link from 'next/link'
import { useId, useRef, useState } from 'react'
import { Foto } from '@/tienda-muestra/components/Foto'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { useFavoritos } from '@/tienda-muestra/FavoritosContext'
import { ENVIO_LOCAL } from '@/tienda-muestra/lib/envio'
import { mx, precioDesde, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { palabrasDe, useTienda } from '@/tienda-muestra/TiendaContext'
import { BTN_LINEA, BTN_PRIMARIO, ENLACE, ETIQUETA, TITULO } from '@/tienda-muestra/estilos'

const PESTAÑAS = [
  { id: 'pedidos', nombre: 'Pedidos' },
  { id: 'direcciones', nombre: 'Direcciones' },
  { id: 'favoritos', nombre: 'Favoritos' },
  { id: 'datos', nombre: 'Mis datos' },
] as const
type Pestaña = (typeof PESTAÑAS)[number]['id']

const DIRECCIONES = [
  { id: 'casa', nombre: 'Casa', principal: true, lineas: ['Ana Ejemplo', 'Calle Ejemplo 123, Col. Centro', 'Guadalajara, Jalisco · CP 44100'] },
  { id: 'oficina', nombre: 'Oficina', principal: false, lineas: ['Ana Ejemplo', 'Av. de Muestra 456, Piso 2', 'Zapopan, Jalisco · CP 45000'] },
]

/**
 * "Mi cuenta" de MUESTRA. Aquí no hay cuentas reales: no se pide correo ni contraseña, no se guarda nada y los datos son de un cliente inventado ("Ana Ejemplo").
 * Sirve para mostrar cómo se vería: pedidos, direcciones, favoritos (estos sí son los que guardaste con el corazón) y datos. Comprar es siempre como invitado.
 */
export function CuentaVista() {
  const { catalogo, base, marca } = useTienda()
  const { ids } = useFavoritos()
  const palabras = palabrasDe(marca.unidad)
  const [activa, setActiva] = useState<Pestaña>('pedidos')
  const idBase = useId()
  const lista = useRef<HTMLDivElement>(null)

  const p = catalogo.piezas
  const pedidos = [
    { numero: `${marca.pedidoPrefijo}-48213`, fecha: 'Hace 3 semanas', estado: 'Entregado', piezas: [p[0], p[3]].filter(Boolean) },
    { numero: `${marca.pedidoPrefijo}-51877`, fecha: 'Hace 2 días', estado: 'En camino', piezas: [p[5]].filter(Boolean) },
  ].filter(x => x.piezas.length)
  const favoritas = ids.map(id => catalogo.piezas.find(x => x.id === id)).filter((x): x is NonNullable<typeof x> => !!x)

  const alTeclear = (e: React.KeyboardEvent) => {
    const i = PESTAÑAS.findIndex(t => t.id === activa)
    const sig = e.key === 'ArrowRight' ? (i + 1) % PESTAÑAS.length : e.key === 'ArrowLeft' ? (i + PESTAÑAS.length - 1) % PESTAÑAS.length : e.key === 'Home' ? 0 : e.key === 'End' ? PESTAÑAS.length - 1 : -1
    if (sig < 0) return
    e.preventDefault(); setActiva(PESTAÑAS[sig].id)
    ;(lista.current?.querySelectorAll<HTMLElement>('[role=tab]')[sig])?.focus()
  }

  return (
    <div>
      <header className="axj-rise text-center">
        <nav aria-label="Ruta" className={ETIQUETA}><Link href={base} className={`${ENLACE} inline-flex min-h-[44px] items-center`}>Inicio</Link></nav>
        <h1 className={`${TITULO} mt-6 text-5xl sm:text-7xl`}>Mi cuenta</h1>
        <p role="note" className="mx-auto mt-8 max-w-2xl border border-border-strong px-5 py-4 text-sm leading-relaxed text-secondary">
          <span className="font-semibold text-foreground">Pantalla de muestra.</span> Aquí no hay cuentas reales: no se pide correo ni contraseña y no se guarda nada. Los datos son de un cliente inventado.
          En una tienda real, tener cuenta sería <span className="font-semibold text-foreground">opcional</span>: siempre puedes comprar como invitado, sin registrarte.
        </p>
      </header>

      <div className="mt-14 grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="border-b border-border pb-6">
            <p className={ETIQUETA}>Cliente de ejemplo</p>
            <p className="font-display mt-2 text-3xl leading-none text-foreground">Hola, Ana</p>
            <p className="mt-2 text-xs text-secondary">ana@ejemplo.com</p>
          </div>
          <div ref={lista} role="tablist" aria-label="Secciones de Mi cuenta" onKeyDown={alTeclear} className="-mx-5 flex gap-2 overflow-x-auto px-5 pt-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0">
            {PESTAÑAS.map(t => (
              <button key={t.id} type="button" role="tab" id={`${idBase}-t-${t.id}`} aria-selected={activa === t.id} aria-controls={`${idBase}-p-${t.id}`} tabIndex={activa === t.id ? 0 : -1} onClick={() => setActiva(t.id)}
                className={`inline-flex min-h-[48px] shrink-0 items-center border-b-2 px-3 text-xs font-bold uppercase tracking-[0.18em] transition-colors lg:justify-between lg:border-b lg:px-0 ${activa === t.id ? 'border-foreground text-foreground' : 'border-transparent text-secondary hover:text-foreground lg:border-border'}`}>
                {t.nombre}{t.id === 'favoritos' && favoritas.length > 0 && <span className="ml-2 text-foreground">({favoritas.length})</span>}
              </button>
            ))}
          </div>
          <Link href={base} className={`${ENLACE} mt-6 hidden min-h-[44px] items-center text-sm text-secondary lg:inline-flex`}>Seguir comprando como invitado</Link>
        </aside>

        <div className="min-w-0">
          {activa === 'pedidos' && (
            <section role="tabpanel" id={`${idBase}-p-pedidos`} aria-labelledby={`${idBase}-t-pedidos`} className="space-y-6">
              <h2 className="font-display text-4xl leading-none text-foreground">Tus pedidos</h2>
              {pedidos.map(o => {
                const subtotal = o.piezas.reduce((s, x) => s + precioDesde(x), 0)
                return (
                  <article key={o.numero} aria-label={`Pedido ${o.numero}`} className="border border-border bg-surface p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div><p className="text-sm font-semibold tracking-wide text-foreground">{o.numero}</p><p className="mt-1 text-xs text-secondary">{o.fecha} · pedido de ejemplo</p></div>
                      <span className={`border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${o.estado === 'En camino' ? 'border-foreground text-foreground' : 'border-border-strong text-secondary'}`}>{o.estado}</span>
                    </div>
                    <ul className="mt-5 divide-y divide-border">
                      {o.piezas.map(x => (
                        <li key={x.id} className="flex items-center gap-4 py-3">
                          <Foto src={rutaFoto(x, 'producto')} alt={x.fotos.producto} chica className="aspect-[3/4] w-14 shrink-0" />
                          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-foreground">{x.nombre}</span><span className="block text-xs text-secondary">1 {palabras.uno}</span></span>
                          <span className="text-sm font-semibold text-foreground">{mx(precioDesde(x))}</span>
                        </li>
                      ))}
                    </ul>
                    {o.estado === 'En camino' && (
                      <ol aria-label="Seguimiento del envío" className="mt-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                        <li className="text-foreground">Preparado</li><li aria-hidden>—</li><li className="text-foreground">En camino</li><li aria-hidden>—</li><li>Entregado</li>
                      </ol>
                    )}
                    <p className="mt-4 flex justify-between border-t border-border pt-4 text-sm text-secondary"><span>Total con envío de ejemplo</span><span className="font-semibold text-foreground">{mx(subtotal + ENVIO_LOCAL)}</span></p>
                  </article>
                )
              })}
              <p className="text-xs text-secondary">Los pedidos de la muestra no existen: son para ver cómo se vería el historial.</p>
            </section>
          )}

          {activa === 'direcciones' && (
            <section role="tabpanel" id={`${idBase}-p-direcciones`} aria-labelledby={`${idBase}-t-direcciones`} className="space-y-6">
              <h2 className="font-display text-4xl leading-none text-foreground">Tus direcciones</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {DIRECCIONES.map(d => (
                  <article key={d.id} aria-label={`Dirección ${d.nombre}`} className="border border-border bg-surface p-6">
                    <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-bold uppercase tracking-[0.16em] text-foreground">{d.nombre}</h3>{d.principal && <span className="border border-foreground px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground">Principal</span>}</div>
                    <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed text-secondary">{d.lineas.map(l => <p key={l}>{l}</p>)}</address>
                    <p className="mt-4 text-xs text-secondary">Dirección de ejemplo.</p>
                  </article>
                ))}
              </div>
              <button type="button" disabled className={`${BTN_LINEA} opacity-50`} title="No disponible en la muestra">Agregar dirección</button>
              <p className="text-xs text-secondary">En la muestra no se pueden agregar ni editar direcciones: no hay cuentas.</p>
            </section>
          )}

          {activa === 'favoritos' && (
            <section role="tabpanel" id={`${idBase}-p-favoritos`} aria-labelledby={`${idBase}-t-favoritos`} className="space-y-6">
              <h2 className="font-display text-4xl leading-none text-foreground">Tus favoritos</h2>
              {favoritas.length ? (
                <>
                  <div className="grid grid-cols-2 gap-x-5 gap-y-10 xl:grid-cols-3">{favoritas.map(x => <PiezaCard key={x.id} pieza={x} />)}</div>
                  <Link href={`${base}/favoritos`} className={`${ENLACE} inline-flex min-h-[44px] items-center text-sm text-secondary`}>Ver la página de favoritos</Link>
                </>
              ) : (
                <div>
                  <p className="max-w-md text-sm leading-relaxed text-secondary">Aún no has guardado nada. Toca el corazón de cualquier {palabras.uno} para verl{palabras.uno === 'pieza' ? 'a' : 'o'} aquí. Estos sí son tus favoritos de esta visita; se quedan en este navegador.</p>
                  <Link href={base} className={`${BTN_PRIMARIO} mt-6`}>Ver {palabras.los} {palabras.otros}</Link>
                </div>
              )}
            </section>
          )}

          {activa === 'datos' && (
            <section role="tabpanel" id={`${idBase}-p-datos`} aria-labelledby={`${idBase}-t-datos`} className="space-y-6">
              <h2 className="font-display text-4xl leading-none text-foreground">Mis datos</h2>
              <dl className="grid max-w-lg grid-cols-[8rem_1fr] gap-y-4 border border-border bg-surface p-6 text-sm">
                <dt className={ETIQUETA}>Nombre</dt><dd className="text-foreground">Ana Ejemplo</dd>
                <dt className={ETIQUETA}>Correo</dt><dd className="text-foreground">ana@ejemplo.com</dd>
                <dt className={ETIQUETA}>Teléfono</dt><dd className="text-foreground">33 0000 0000</dd>
                <dt className={ETIQUETA}>Boletín</dt><dd className="text-foreground">Suscrita (de ejemplo)</dd>
              </dl>
              <p className="max-w-lg text-xs leading-relaxed text-secondary">Datos inventados, solo de lectura. En una tienda real podrías editarlos o borrarlos, y nada de esto sería necesario para comprar: siempre puedes pagar como invitado.</p>
            </section>
          )}

          <div className="mt-14 flex flex-col items-start gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between lg:hidden">
            <p className="text-sm text-secondary">¿Sin cuenta? Compras como invitado, siempre.</p>
            <Link href={base} className={BTN_PRIMARIO}>Seguir comprando</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

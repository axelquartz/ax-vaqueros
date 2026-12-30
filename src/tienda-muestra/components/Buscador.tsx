'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Foto } from '@/tienda-muestra/components/Foto'
import { buscarPiezas } from '@/tienda-muestra/lib/buscar'
import { mx, precioDesde, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { palabrasDe, useTienda } from '@/tienda-muestra/TiendaContext'
import { ETIQUETA } from '@/tienda-muestra/estilos'

const Lupa = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
)

/**
 * Buscador del encabezado: un botón que abre un panel con el campo y los resultados en vivo (hasta 6, con foto y precio). Enter o "Ver todos" llevan a la página de
 * resultados. Escape o un clic fuera lo cierran, y el foco vuelve al botón. Todo se busca en el catálogo de la tienda, sin servidor.
 */
export function Buscador() {
  const { catalogo, base, marca } = useTienda()
  const router = useRouter()
  const [abierto, setAbierto] = useState(false)
  const [q, setQ] = useState('')
  const raiz = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)
  const campo = useRef<HTMLInputElement>(null)
  const idPanel = useId()
  const resultados = useMemo(() => buscarPiezas(catalogo, q, 60), [catalogo, q])
  const palabras = palabrasDe(marca.unidad)

  const cerrar = (volver = true) => { setAbierto(false); if (volver) boton.current?.focus() }
  useEffect(() => { if (abierto) campo.current?.focus() }, [abierto])
  useEffect(() => {
    if (!abierto) return
    const fuera = (e: PointerEvent) => { if (!raiz.current?.contains(e.target as Node)) setAbierto(false) }
    document.addEventListener('pointerdown', fuera)
    return () => document.removeEventListener('pointerdown', fuera)
  }, [abierto])

  const irATodos = (e: React.FormEvent) => { e.preventDefault(); if (!q.trim()) return; setAbierto(false); router.push(`${base}/buscar?q=${encodeURIComponent(q.trim())}`) }

  return (
    <div ref={raiz} className="relative" onKeyDown={e => { if (e.key === 'Escape' && abierto) { e.stopPropagation(); cerrar() } }}>
      <button ref={boton} type="button" aria-expanded={abierto} aria-controls={idPanel} aria-label="Buscar" onClick={() => setAbierto(a => !a)}
        className={`${ETIQUETA} inline-flex min-h-[44px] items-center gap-2 !text-foreground transition-opacity hover:opacity-60`}>
        <Lupa /><span className="hidden lg:inline">Buscar</span>
      </button>
      {abierto && (
        <div id={idPanel} role="dialog" aria-label={`Buscar ${palabras.otros}`}
          className="axj-pop fixed inset-x-3 top-24 z-50 max-h-[80vh] overflow-y-auto border-y border-border bg-background px-5 pb-6 pt-5 shadow-xl sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:mt-3 sm:w-[28rem] sm:border sm:px-6">
          <form role="search" onSubmit={irATodos}>
            <label htmlFor={`${idPanel}-q`} className="sr-only">Buscar {palabras.otros}</label>
            <div className="flex items-center gap-3 border-b border-border-strong focus-within:border-foreground">
              <Lupa />
              <input id={`${idPanel}-q`} ref={campo} type="search" value={q} onChange={e => setQ(e.target.value)} autoComplete="off" enterKeyHint="search"
                placeholder={`Busca por nombre, material o colección`} className="axj-sin-aro min-h-[48px] w-full bg-transparent text-base text-foreground placeholder:text-muted focus:outline-none" />
              {q && <button type="button" aria-label="Borrar búsqueda" onClick={() => { setQ(''); campo.current?.focus() }} className="flex h-11 w-11 shrink-0 items-center justify-center text-xl text-secondary hover:text-foreground">×</button>}
            </div>
          </form>
          <div aria-live="polite" className="mt-4">
            {!q.trim() ? (
              <div>
                <p className={ETIQUETA}>Colecciones</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {catalogo.colecciones.map(c => <li key={c.id}><Link href={`${base}/coleccion/${c.id}`} onClick={() => setAbierto(false)} className="inline-flex min-h-[44px] items-center border border-border-strong px-4 text-xs font-bold uppercase tracking-[0.14em] text-foreground transition-colors hover:border-foreground">{c.nombre}</Link></li>)}
                </ul>
              </div>
            ) : resultados.length === 0 ? (
              <p className="py-4 text-sm text-secondary">Sin resultados para “{q.trim()}”. Prueba con otra palabra, como un material o una colección.</p>
            ) : (
              <>
                <p className="sr-only">{resultados.length} resultados</p>
                <ul className="divide-y divide-border">
                  {resultados.slice(0, 6).map(p => (
                    <li key={p.id}>
                      <Link href={`${base}/pieza/${p.id}`} onClick={() => setAbierto(false)} className="flex min-h-[64px] items-center gap-4 py-2.5 transition-opacity hover:opacity-70">
                        <Foto src={rutaFoto(p, 'producto')} alt={p.fotos.producto} chica className="aspect-[3/4] w-12 shrink-0" />
                        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-foreground">{p.nombre}</span><span className="block truncate text-xs text-secondary">{catalogo.colecciones.find(c => c.id === p.coleccion)?.nombre}</span></span>
                        <span className="shrink-0 text-sm font-semibold text-foreground">{mx(precioDesde(p))}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={`${base}/buscar?q=${encodeURIComponent(q.trim())}`} onClick={() => setAbierto(false)} className="mt-3 flex min-h-[44px] items-center justify-center border border-foreground text-xs font-bold uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-inverse">
                  Ver los {resultados.length} resultados
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

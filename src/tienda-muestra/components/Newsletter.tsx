'use client'

import { useState } from 'react'
import { useTienda } from '@/tienda-muestra/TiendaContext'

/** Correo con forma válida (lo justo para avisar de un error de dedo; no se guarda ni se envía a ningún lado). */
export const correoValido = (v: string) => /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && v.trim().length <= 120

/**
 * Suscripción al boletín del pie. Es de MUESTRA: valida el correo y confirma en pantalla, pero no guarda ni envía nada, y lo dice. Va sobre fondo oscuro.
 */
export function Newsletter() {
  const { marca } = useTienda()
  const n = marca.newsletter
  const [correo, setCorreo] = useState('')
  const [estado, setEstado] = useState<'inicio' | 'error' | 'listo'>('inicio')
  if (!n) return null
  const enviar = (e: React.FormEvent) => { e.preventDefault(); setEstado(correoValido(correo) ? 'listo' : 'error') }
  return (
    <section aria-labelledby="boletin" className="axj-oscuro">
      <h2 id="boletin" className="font-display text-4xl leading-[1.05] text-inverse sm:text-5xl">{n.titulo}</h2>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-inverse/70">{n.texto}</p>
      {estado === 'listo' ? (
        <p role="status" className="mt-8 max-w-md border border-inverse/30 px-5 py-4 text-sm text-inverse">Gracias, {correo.trim()}. {n.nota}</p>
      ) : (
        <form onSubmit={enviar} noValidate className="mt-8 max-w-md">
          <label htmlFor="boletin-correo" className="sr-only">Tu correo</label>
          <div className="flex border-b border-inverse/50 focus-within:border-inverse">
            <input id="boletin-correo" name="correo" type="email" autoComplete="email" inputMode="email" placeholder="Tu correo" value={correo}
              onChange={e => { setCorreo(e.target.value); if (estado === 'error') setEstado('inicio') }} aria-invalid={estado === 'error'} aria-describedby="boletin-nota"
              className="axj-sin-aro min-h-[48px] w-full bg-transparent text-base text-inverse placeholder:text-inverse/50 focus:outline-none" />
            <button className="min-h-[48px] shrink-0 pl-4 text-xs font-bold uppercase tracking-[0.18em] text-inverse transition-opacity hover:opacity-70">{n.boton}</button>
          </div>
          <p id="boletin-nota" role={estado === 'error' ? 'alert' : undefined} className={`mt-3 text-xs ${estado === 'error' ? 'text-inverse' : 'text-inverse/55'}`}>
            {estado === 'error' ? 'Escribe un correo válido, por ejemplo nombre@correo.com.' : n.nota}
          </p>
        </form>
      )}
    </section>
  )
}

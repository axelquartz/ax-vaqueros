'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTienda } from '@/tienda-muestra/TiendaContext'

/**
 * Favoritos de la visita. Se guardan en el navegador (localStorage, una llave por tienda) para que sigan ahí si recargas; no se envían a ningún lado.
 * Si el navegador no deja guardar (modo privado, sitio bloqueado), siguen funcionando mientras la página esté abierta.
 */
interface Valor {
  ids: string[]
  cuenta: number
  esFavorito: (piezaId: string) => boolean
  alternar: (piezaId: string) => void
}

const Ctx = createContext<Valor | null>(null)

const leer = (llave: string): string[] => {
  try {
    const crudo = window.localStorage.getItem(llave)
    const v = crudo ? JSON.parse(crudo) : []
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 200) : []
  } catch { return [] }
}
const guardar = (llave: string, ids: string[]) => { try { window.localStorage.setItem(llave, JSON.stringify(ids)) } catch { /* sin almacenamiento: queda en memoria */ } }

export function FavoritosProvider({ children }: { children: ReactNode }) {
  const { id, catalogo } = useTienda()
  const llave = `axj-fav:${id}`
  const [ids, setIds] = useState<string[]>([])
  // Al montar se leen los guardados (después de hidratar, para que el servidor y el cliente coincidan); solo se conservan los que siguen en el catálogo.
  useEffect(() => {
    const validos = new Set(catalogo.piezas.map(p => p.id))
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIds(leer(llave).filter(x => validos.has(x)))
  }, [llave, catalogo])

  const alternar = useCallback((piezaId: string) => {
    setIds(actual => {
      const sig = actual.includes(piezaId) ? actual.filter(x => x !== piezaId) : [...actual, piezaId]
      guardar(llave, sig)
      return sig
    })
  }, [llave])

  const valor = useMemo<Valor>(() => ({ ids, cuenta: ids.length, esFavorito: x => ids.includes(x), alternar }), [ids, alternar])
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useFavoritos(): Valor {
  const v = useContext(Ctx)
  if (!v) throw new Error('useFavoritos va dentro de <FavoritosProvider>')
  return v
}

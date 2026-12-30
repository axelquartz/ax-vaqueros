'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { agregar, alternarRegalo, cambiarCantidad, quitar, resumir, type ResumenCarrito } from '@/tienda-muestra/lib/carrito'
import { useTienda } from '@/tienda-muestra/TiendaContext'
import type { Linea } from '@/tienda-muestra/tipos'

/** El carrito vive solo en memoria (en el layout, así sigue entre pantallas): no se guarda nada en el navegador. */

/** Lo último que se agregó (para avisarlo): cuántas piezas entraron de verdad (0 si ya se tenían todas las existencias). */
export interface Agregado { id: number; piezaId: string; varianteId: string; agregadas: number }

interface Valor {
  ultimo: Agregado | null
  lineas: Linea[]
  resumen: ResumenCarrito
  cupon: string
  cp: string
  setCupon: (v: string) => void
  setCp: (v: string) => void
  agregar: (piezaId: string, varianteId: string, cantidad?: number) => void
  cambiarCantidad: (piezaId: string, varianteId: string, cantidad: number) => void
  quitar: (piezaId: string, varianteId: string) => void
  alternarRegalo: (piezaId: string, varianteId: string) => void
  vaciar: () => void
}

const Ctx = createContext<Valor | null>(null)

export function CarritoProvider({ children }: { children: ReactNode }) {
  const { catalogo: cat } = useTienda()
  const [lineas, setLineas] = useState<Linea[]>([])
  const [cupon, setCupon] = useState('')
  const [cp, setCp] = useState('')
  const [ultimo, setUltimo] = useState<Agregado | null>(null)

  const valor = useMemo<Valor>(() => ({
    ultimo, lineas, cupon, cp, setCupon, setCp,
    resumen: resumir(lineas, cupon, cp, cat),
    agregar: (p, v, c) => {
      const total = (ls: Linea[]) => ls.reduce((s, l) => s + l.cantidad, 0)
      const siguiente = agregar(lineas, p, v, c, cat)
      setLineas(siguiente)
      setUltimo({ id: Date.now(), piezaId: p, varianteId: v, agregadas: total(siguiente) - total(lineas) })
    },
    cambiarCantidad: (p, v, c) => setLineas(l => cambiarCantidad(l, p, v, c, cat)),
    quitar: (p, v) => setLineas(l => quitar(l, p, v)),
    alternarRegalo: (p, v) => setLineas(l => alternarRegalo(l, p, v)),
    vaciar: () => { setLineas([]); setCupon('') },
  }), [ultimo, lineas, cupon, cp, cat])
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useCarritoMuestra(): Valor {
  const v = useContext(Ctx)
  if (!v) throw new Error('useCarritoMuestra va dentro de <CarritoProvider>')
  return v
}

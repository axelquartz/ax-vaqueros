'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { agregar, alternarRegalo, cambiarCantidad, quitar, resumir, type ResumenCarrito } from '@/tienda-muestra/lib/carrito'
import type { Linea } from '@/tienda-muestra/tipos'

/** El carrito vive solo en memoria (en el layout, así sigue entre pantallas): no se guarda nada en el navegador. */

interface Valor {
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
  const [lineas, setLineas] = useState<Linea[]>([])
  const [cupon, setCupon] = useState('')
  const [cp, setCp] = useState('')

  const valor = useMemo<Valor>(() => ({
    lineas, cupon, cp, setCupon, setCp,
    resumen: resumir(lineas, cupon, cp),
    agregar: (p, v, c) => setLineas(l => agregar(l, p, v, c)),
    cambiarCantidad: (p, v, c) => setLineas(l => cambiarCantidad(l, p, v, c)),
    quitar: (p, v) => setLineas(l => quitar(l, p, v)),
    alternarRegalo: (p, v) => setLineas(l => alternarRegalo(l, p, v)),
    vaciar: () => { setLineas([]); setCupon('') },
  }), [lineas, cupon, cp])
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useCarritoMuestra(): Valor {
  const v = useContext(Ctx)
  if (!v) throw new Error('useCarritoMuestra va dentro de <CarritoProvider>')
  return v
}

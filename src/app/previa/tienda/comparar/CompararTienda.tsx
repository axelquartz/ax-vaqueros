'use client'

import { Comparador } from '@/app/previa/comparar/Comparador'
import { partesDeHashTienda } from '@/lib/previaDemo'

const OPCIONES = [{ id: 'beige', nombre: 'Beige' }, { id: 'blanco', nombre: 'Blanco' }, { id: 'negro', nombre: 'Negro (modo oscuro)' }]
const leer = (hash: string) => { const h = partesDeHashTienda(hash); return h ? { p: h.p, s: h.s } : null }

export function CompararTienda() {
  return <Comparador ruta="/previa/tienda" opciones={OPCIONES} titulo="Compara los fondos de la tienda" que="cada fondo" leer={leer} etiquetaSugerido="predeterminado" />
}

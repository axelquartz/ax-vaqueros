import { Suspense } from 'react'
import { BuscarVista } from '@/tienda-muestra/components/ListaVistas'
import { CONTENEDOR } from '@/tienda-muestra/estilos'

/** La vista lee la búsqueda de la dirección: por eso va dentro de un <Suspense>. */
export default function BuscarPagina() { return <div className={CONTENEDOR}><Suspense fallback={null}><BuscarVista /></Suspense></div> }

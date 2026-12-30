import { Envoltura } from '@/servicios-muestra/Envoltura'
import { GRAVITAS } from '@/servicios-muestra/gravitas'
import { PaginaServicios } from '@/servicios-muestra/PaginaServicios'

export default function ServiciosMuestra() {
  return <Envoltura d={GRAVITAS}><PaginaServicios x={GRAVITAS} /></Envoltura>
}

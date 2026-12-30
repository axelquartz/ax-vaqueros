import { CuentaVista } from '@/tienda-muestra/components/CuentaVista'
import { CONTENEDOR } from '@/tienda-muestra/estilos'

/** "Mi cuenta" de muestra: solo existe en Ax Joyas (la muestra), no en las tiendas de prospectos. */
export default function CuentaPagina() { return <div className={CONTENEDOR}><CuentaVista /></div> }

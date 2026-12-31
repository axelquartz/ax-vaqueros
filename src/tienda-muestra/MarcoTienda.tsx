import type { PaqueteTienda } from '@/lib/demoPaquete'
import { temaDeTienda } from '@/lib/tiendaPaquete'
import type { DatosTienda } from '@/tienda-muestra/TiendaContext'
import { CarritoProvider } from '@/tienda-muestra/CarritoContext'
import { AvisoAgregado, BarraMuestra, CarritoFlotante, Encabezado, Pie } from '@/tienda-muestra/components/Marco'
import { CSS } from '@/tienda-muestra/estilosGlobales'
import { cormorant, jost, oswald, robotoSlab } from '@/tienda-muestra/fuente'
import { FavoritosProvider } from '@/tienda-muestra/FavoritosContext'
import { TiendaProvider } from '@/tienda-muestra/TiendaContext'

/** El marco de una tienda de muestra (tema, fuentes, encabezado, carrito y pie): lo usan la tienda publicada (/t/<clave>) y la vista previa de AxOps (/previa/tienda). */
export function MarcoTienda({ paquete, datos, children }: { paquete: PaqueteTienda; datos: DatosTienda; children: React.ReactNode }) {
  const { fondo, vars, clase, oscuro } = temaDeTienda(paquete.color, paquete.perfil, paquete.fondo)
  return (
    <>
      {/* Aquí no aplica la cinta de recorridos del demo de restaurante, y el fondo de la página es el de la tienda. */}
      <style dangerouslySetInnerHTML={{ __html: `[data-demo-banner]{display:none}body{background:${fondo}}${oscuro ? 'html{color-scheme:dark}' : ''}${CSS}` }} />
      <div style={vars as React.CSSProperties} className={`axj-root ${clase} ${jost.variable} ${cormorant.variable} ${robotoSlab.variable} ${oswald.variable} min-h-screen bg-background font-sans text-foreground antialiased`}>
        <TiendaProvider datos={datos}>
          <CarritoProvider><FavoritosProvider>
            <BarraMuestra />
            <Encabezado />
            <main className="py-10 sm:py-14">{children}</main>
            <Pie />
            <CarritoFlotante />
            <AvisoAgregado />
          </FavoritosProvider></CarritoProvider>
        </TiendaProvider>
      </div>
    </>
  )
}

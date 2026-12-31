'use client'

import { useState, useEffect } from 'react'
import { ProductCard } from '@/components/menu/ProductCard'
import { ProductSheet } from '@/components/menu/ProductSheet'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { RecuadroValor } from '@/components/demo/RecuadroValor'
import { AnnouncementBanner } from '@/components/layout/AnnouncementBanner'
import { TopBanner } from '@/components/layout/TopBanner'
import { useCart } from '@/context/CartContext'
import { isStoreOpen, getStoreStatusText } from '@/lib/storeHours'
import { useCatalogo } from '@/hooks/useCatalogo'
import { useMenu } from '@/hooks/useMenu'
import type { Product } from '@/types/menu'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { PortadaDemo } from '@/components/menu/PortadaDemo'
import { Destacados, Titulo } from '@/components/menu/Destacados'
import { BotonVerPlanes } from '@/components/planes/BotonVerPlanes'
import { useDemo } from '@/lib/demoCliente'

export default function MenuPage() {
  const [activeCategory, setActiveCategory] = useState('todos')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const { itemCount } = useCart()
  const [storeOpen, setStoreOpen]     = useState(true)
  const [storeStatus, setStoreStatus] = useState('')

  useEffect(() => {
    setStoreOpen(isStoreOpen())
    setStoreStatus(getStoreStatusText())
  }, [])

  const menuData = useCatalogo()
  const demo = useDemo()
  const estilo = demo?.estilo ?? 'oscuro' // el diseño nuevo vale para todas las tiendas; sin estilo propio, el oscuro de la marca
  const { products: catalog, ordersPaused } = useMenu()
  const products = catalog.filter(
    p => (activeCategory === 'todos' || p.categoryId === activeCategory) && p.available
  )

  return (
    <div className="min-h-screen flex flex-col">

      <SiteHeader
        // En el demo de un prospecto el estado va en la portada con SU horario; el de aquí es el de Vaquero's.
        status={!demo && storeStatus && (
          <span className={`text-xs font-medium ${storeOpen ? 'text-success' : 'text-muted'}`}>
            {storeOpen ? '● Abierto' : '● Cerrado'}
          </span>
        )}
      />

      {ordersPaused && (
        <p role="status" className="bg-warning/10 border-b border-warning/25 text-warning text-sm text-center px-4 py-2">
          Por ahora no estamos recibiendo pedidos. Vuelve en unos minutos.
        </p>
      )}
      <TopBanner />
      <AnnouncementBanner />
      <PortadaDemo />
      <RecuadroValor />

      {/* Categorías: en los demos de prospecto, rótulos en versalitas con filete (sin emojis), centrados cuando caben */}
      <div className="sticky top-[var(--alto-encabezado,3.5rem)] z-20 bg-background/90 backdrop-blur-md border-b border-border-subtle">
        <div className="max-w-[90vw] mx-auto px-4">
          <div className={['flex overflow-x-auto no-scrollbar', estilo ? 'gap-6 py-1 [&>*:first-child]:ml-auto [&>*:last-child]:mr-auto' : 'gap-1 py-3'].join(' ')}>
            {menuData.categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={[
                  'shrink-0 flex items-center gap-2 transition-colors',
                  estilo
                    ? `min-h-12 border-b-2 px-1 text-xs font-bold uppercase tracking-[0.2em] ${activeCategory === cat.id ? 'border-brand text-foreground' : 'border-transparent text-muted hover:text-foreground'}`
                    : `px-4 py-2 rounded-full border text-sm font-semibold ${activeCategory === cat.id ? 'bg-brand text-inverse border-brand' : 'bg-surface border-border text-secondary hover:border-border-strong'}`,
                ].join(' ')}
              >
                {!estilo && <span>{cat.emoji}</span>}
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeCategory === 'todos' && <Destacados onSelect={setSelectedProduct} paused={ordersPaused} />}

      {/* Productos */}
      <main id="menu" className={[
        'flex-1 w-full scroll-mt-28',
        estilo ? 'px-4 pt-10 sm:pt-14' : 'px-3 py-3',
        itemCount > 0 ? 'pb-24' : estilo ? 'pb-16' : 'pb-6',
      ].join(' ')}>
        {estilo && (
          <div className="mx-auto w-full max-w-[min(90vw,1200px)]">
            <Titulo eyebrow="Platillos" titulo={activeCategory === 'todos' ? 'La carta' : (menuData.categories.find(c => c.id === activeCategory)?.label ?? 'La carta')} />
          </div>
        )}
        {products.length === 0 && (
          <p className="text-muted text-sm text-center py-10">Sin productos disponibles</p>
        )}
        <div className={estilo ? 'grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-9 sm:gap-x-7 sm:gap-y-12 max-w-[min(90vw,1200px)] mx-auto w-full' : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 max-w-[90vw] mx-auto w-full'}>
          {products.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={setSelectedProduct}
              paused={ordersPaused}
            />
          ))}
        </div>
        <BotonVerPlanes />
      </main>

      <ProductSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <CartDrawer ordersPaused={ordersPaused} />
    </div>
  )
}

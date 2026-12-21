'use client'

import { useDemo } from '@/lib/demoCliente'
import bannerData from '@/data/topBanner.json'

const wrapper = 'max-w-[90vw] mx-auto w-full mt-3 mb-1 rounded-2xl overflow-hidden'

export function TopBanner() {
  const demo = useDemo()
  // El banner trae el logo y la foto de Vaquero's: en el demo de un prospecto no se muestra
  if (demo || !bannerData.active || !bannerData.image) return null

  const img = (
    <img
      src={bannerData.image}
      alt={bannerData.alt}
      width={1600}
      height={400}
      className="w-full aspect-[4/1] object-cover block"
    />
  )

  if (bannerData.href) {
    return (
      <a href={bannerData.href} target="_blank" rel="noopener noreferrer" className={wrapper}>
        {img}
      </a>
    )
  }

  return <div className={wrapper}>{img}</div>
}

'use client'

import { withBase } from '@/lib/basePath'
import { SampleTag } from '@/components/menu/SampleTag'
import dynamic from 'next/dynamic'
import { useNegocio, useDemo } from '@/lib/demoCliente'
import hoursData from '@/data/hours.json'
import { ALWAYS_OPEN } from '@/lib/storeHours'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { Ornamento } from '@/components/menu/Destacados'

const LocationMap = dynamic(
  () => import('@/components/maps/LocationMap').then(m => m.LocationMap),
  { ssr: false }
)

const SocialIcon = {
  instagram: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  ),
  tiktok: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
    </svg>
  ),
}

interface GalleryPhoto {
  src: string
  srcSet?: string
  width?: number
  height?: number
  alt: string
}

/** Fotos del local: usa galleryPhotos (con tamaños y alt) y si no hay, la lista simple de gallery. */
function galleryPhotos(data: { name: string; gallery: string[]; galleryPhotos?: GalleryPhoto[] }): GalleryPhoto[] {
  if (data.galleryPhotos?.length) return data.galleryPhotos
  return data.gallery.map((src, i) => ({ src, alt: `${data.name} ${i + 1}` }))
}

export default function NosotrosPage() {
  const businessData = useNegocio()
  const ejemplo = useDemo()?.simulado?.textos
  const { coords } = businessData
  const photos = galleryPhotos(businessData)
  const heroPhotos = photos.slice(0, 2)
  const morePhotos = photos.slice(2)

  return (
    <div className="min-h-screen flex flex-col bg-background">

      <SiteHeader />

      <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 pb-20 space-y-12 mt-8">

        {/* Encabezado tipográfico cuando no hay fotos del local */}
        {!heroPhotos.length && (
          <header className="ent pt-6 text-center sm:pt-12">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.32em] text-muted">Nosotros</p>
            <h1 className="font-display text-[2.6rem] font-semibold leading-[1] text-foreground sm:text-6xl">{businessData.name}</h1>
            {businessData.tagline && <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">{businessData.tagline}</p>}
            <Ornamento className="mt-6" />
          </header>
        )}

        {/* Hero: fotos del local (la fachada primero) */}
        {heroPhotos.length > 0 && (
        <div className="relative max-w-3xl mx-auto w-full">
          <div className={['grid gap-2', heroPhotos.length > 1 ? 'grid-cols-2' : 'grid-cols-1'].join(' ')}>
            {heroPhotos.map((photo, i) => (
              <div key={photo.src} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                srcSet={photo.srcSet}
                sizes={heroPhotos.length > 1 ? '(min-width: 768px) 384px, 45vw' : '(min-width: 768px) 768px, 90vw'}
                width={photo.width}
                height={photo.height}
                alt={photo.alt}
                fetchPriority={i === 0 ? 'high' : 'auto'}
                decoding="async"
                className={[
                  'w-full object-cover rounded-2xl bg-elevated',
                  heroPhotos.length > 1 ? 'aspect-[3/4]' : 'aspect-[16/9]',
                ].join(' ')}
              />
              <SampleTag src={photo.src} className="bottom-auto top-2 left-2" />
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 rounded-b-2xl bg-gradient-to-t from-background/90 via-background/40 to-transparent" />
          <div className="absolute bottom-0 left-0 p-5 sm:p-6">
            <h1 className="font-display text-[2.125rem] font-bold leading-none text-foreground">{businessData.name}</h1>
            <p className="text-brand-ink text-sm font-medium mt-1">{businessData.tagline}</p>
          </div>
        </div>
        )}

        {(businessData as { galleryIsSample?: boolean }).galleryIsSample && (
          <p className="text-muted text-xs text-center -mt-4">Imágenes de ejemplo generadas con IA.</p>
        )}

        {/* Descripción (en el demo, solo si hay historia verificable) */}
        {businessData.description && (
        <div className="mx-auto max-w-2xl space-y-4 px-1">
          <div className="text-center">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted">Quiénes somos</p>
            <h2 className="font-display text-3xl font-semibold leading-none text-foreground sm:text-4xl">Nuestra historia</h2>
            <Ornamento className="mt-5" />
          </div>
          <p className="text-secondary text-base sm:text-lg leading-[1.85] first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-6xl first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-brand-ink">{businessData.description}</p>
          {ejemplo && <p role="note" className="max-w-xl rounded-[var(--radius-md)] border border-warning/50 bg-warning/10 px-3 py-2 text-xs text-foreground"><strong>Texto de ejemplo.</strong> Algunos textos de esta página (historia, qué vende u horario) son ilustrativos porque no se encontraron los reales.</p>}
          {businessData.founded && <p className="text-muted text-xs">Fundado en {businessData.founded}</p>}
        </div>
        )}

        {/* Galería */}
        {morePhotos.length > 0 && (
          <div className="grid grid-cols-3 gap-2 max-w-3xl mx-auto w-full">
            {morePhotos.map((photo, i) => (
              <div key={photo.src} className={['relative', i === 0 ? 'col-span-2' : ''].join(' ')}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                srcSet={photo.srcSet}
                sizes={i === 0 ? '(min-width: 768px) 512px, 60vw' : '(min-width: 768px) 256px, 30vw'}
                width={photo.width}
                height={photo.height}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
                className={[
                  'w-full h-full object-cover rounded-xl bg-elevated',
                  i === 0 ? 'aspect-[4/3]' : '',
                ].join(' ')}
              />
              <SampleTag src={photo.src} />
              </div>
            ))}
          </div>
        )}

        {/* Contacto + Horario */}
        <div className="grid gap-10 border-t border-border px-1 pt-10 sm:grid-cols-2 sm:gap-16">
          {(businessData.address || businessData.phone || businessData.whatsapp) && (
          <div className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted">Contacto</h3>
            <div className="space-y-2 text-base">
              {businessData.address && <p className="text-secondary">{businessData.address}</p>}
              {businessData.address && businessData.demo && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${businessData.name} ${businessData.address}`)}`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-ink hover:opacity-80">Cómo llegar <span aria-hidden>→</span></a>}
              {businessData.phone && <a
                href={`tel:${businessData.phone}`}
                className="flex items-center gap-2 text-secondary hover:text-foreground transition-colors"
              >
                <span>📞</span> {businessData.phone}
              </a>}
              {businessData.whatsapp && <a
                href={`https://wa.me/${businessData.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-brand-ink hover:opacity-80 transition-opacity font-medium"
              >
                <span>💬</span> WhatsApp
              </a>}
            </div>
          </div>
          )}

          <div className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted">Horario</h3>
            {businessData.demo ? (
              businessData.horarioTexto
                ? <p className="text-base text-foreground">{businessData.horarioTexto}</p>
                : <p className="text-base text-muted">Horario no disponible</p>
            ) : ALWAYS_OPEN ? (
              <p className="text-xs text-foreground">Abierto 24 horas</p>
            ) : (
            <div className="space-y-1.5">
              {(hoursData.schedule as { day: number; label: string; open: string | null; close: string | null }[]).map(day => (
                <div key={day.day} className="flex justify-between text-xs">
                  <span className="text-secondary w-24">{day.label}</span>
                  {day.open && day.close
                    ? <span className="text-foreground">{day.open} – {day.close}</span>
                    : <span className="text-muted">Cerrado</span>
                  }
                </div>
              ))}
            </div>
            )}
          </div>
        </div>

        {/* Mapa (el demo no muestra el mapa de Vaquero's) */}
        {!businessData.demo && (
        <div className="space-y-3 px-1">
          <h2 className="font-display text-[1.625rem] font-bold leading-none text-foreground">¿Dónde estamos?</h2>
          <p className="text-secondary text-xs">{businessData.address}</p>
          <div className="rounded-2xl overflow-hidden border border-border h-56 sm:h-72">
            <LocationMap lat={coords.lat} lng={coords.lng} />
          </div>
          <a
            href={`https://maps.google.com/?q=${coords.lat},${coords.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs text-brand-ink hover:opacity-80 transition-opacity"
          >
            Abrir en Google Maps →
          </a>
        </div>
        )}

        {/* Redes sociales */}
        {Object.keys(businessData.social).length > 0 && (
        <div className="space-y-4 px-1">
          <h2 className="font-display text-[1.625rem] font-bold leading-none text-foreground">Síguenos</h2>
          <div className="flex gap-3">
            {(Object.entries(businessData.social) as [keyof typeof SocialIcon, string][]).map(([key, url]) => (
              <a
                key={key}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 bg-surface border border-border hover:border-brand/50 rounded-full px-4 py-2.5 text-secondary hover:text-foreground transition-colors text-xs font-medium"
              >
                {SocialIcon[key]}
                <span className="capitalize">{key}</span>
              </a>
            ))}
          </div>
        </div>
        )}

        <p className="px-1 text-xs text-muted">
          <a href={withBase('/privacidad')} className="hover:text-foreground underline underline-offset-2">Aviso de privacidad</a>
        </p>

      </div>
    </div>
  )
}

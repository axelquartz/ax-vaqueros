'use client'

import { storageKey } from '@/lib/basePath'
import { useState, useEffect } from 'react'
import announcementsData from '@/data/announcements.json'
import business from '@/data/business.json'
import { useDemo } from '@/lib/demoCliente'

type BannerType = 'info' | 'warning' | 'promo'

const styles: Record<BannerType, string> = {
  info:    'bg-elevated     border-border       text-secondary',
  warning: 'bg-warning/10  border-warning/30   text-warning',
  promo:   'bg-brand/10    border-brand/30     text-brand-ink',
}

const DISMISS_KEY = storageKey('ax_banner_dismissed')

export function AnnouncementBanner() {
  const [visible, setVisible] = useState(false)
  const demo = useDemo()
  // El aviso de cada giro nombra a su negocio de ejemplo: en el demo de un prospecto va el nombre del prospecto
  const base = demo ? announcementsData.message.split(business.name).join(demo.nombre) : announcementsData.message
  // Un menú propio con pocos platillos con precio se avisa: el de su tienda se arma completo
  const mensaje = demo?.menuParcial ? `${base} Menú parcial: aquí van solo algunos platillos; en tu tienda va completo.` : base

  useEffect(() => {
    if (!announcementsData.active || !announcementsData.message) return
    // Re-muestra si el mensaje cambió desde la última vez que se cerró
    const dismissed = localStorage.getItem(DISMISS_KEY)
    if (dismissed !== announcementsData.message) setVisible(true)
  }, [])

  if (!visible) return null

  const type = (announcementsData.type as BannerType) ?? 'info'

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, announcementsData.message)
    setVisible(false)
  }

  return (
    <div className={`border-b px-4 py-2.5 flex items-center gap-3 animate-fade-in ${styles[type]}`}>
      <p className="flex-1 text-xs font-medium leading-snug">
        {mensaje}
      </p>
      {announcementsData.dismissible && (
        <button
          onClick={dismiss}
          className="shrink-0 opacity-60 hover:opacity-100 transition-opacity text-sm leading-none"
          aria-label="Cerrar"
        >
          ✕
        </button>
      )}
    </div>
  )
}

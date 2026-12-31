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

/** El texto del aviso: en un demo de prospecto, corto y con lo que de verdad aplica a ese demo (menú o textos de ejemplo, menú parcial). */
export function mensajeDelAviso(demo: { menuParcial?: boolean; simulado?: { menu?: boolean; textos?: boolean } } | null, base: string, nombreBase: string): string {
  if (!demo) return base.split(nombreBase).join(nombreBase)
  const partes = ['Demo de ejemplo: todo es simulado, no se cobra nada.']
  if (demo.simulado?.menu && demo.simulado.textos) partes.push('Menú y textos de ejemplo.')
  else if (demo.simulado?.menu) partes.push('Menú de ejemplo: platillos y precios ilustrativos; el menú final será mucho más completo y real.')
  else if (demo.simulado?.textos) partes.push('Algunos textos son de ejemplo.')
  else if (demo.menuParcial) partes.push('Carta corta de ejemplo con los platillos que se encontraron: el menú final será mucho más completo y real.')
  return partes.join(' ')
}

export function AnnouncementBanner() {
  const [visible, setVisible] = useState(false)
  const demo = useDemo()
  // UN solo aviso corto y cerrable: "demo" y, si aplica, que el menú o los textos son de ejemplo o que el menú es parcial.
  const mensaje = mensajeDelAviso(demo, announcementsData.message, business.name)
  useEffect(() => {
    if (!announcementsData.active || !announcementsData.message) return
    // Re-muestra si el mensaje cambió desde la última vez que se cerró
    let cerrado = false
    try { cerrado = localStorage.getItem(DISMISS_KEY) === mensaje } catch { /* sin almacenamiento: se muestra */ }
    setVisible(!cerrado)
  }, [mensaje])

  if (!visible) return null

  const type = (announcementsData.type as BannerType) ?? 'info'

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, mensaje) } catch { /* nada que guardar */ }
    setVisible(false)
  }

  return (
    <div className={`border-b px-4 py-1.5 flex items-center gap-3 animate-fade-in ${styles[type]}`}>
      <p className="flex-1 text-[11px] font-medium leading-snug">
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

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { withBase } from '@/lib/basePath'

/** La liga de la tienda con una marca de origen, para saber de dónde llegan los clientes (el sitio ya la ignora al mostrar el menú). */
export function ligaConOrigen(base: string, origen: 'google' | 'instagram' | 'whatsapp'): string {
  const medio = { google: 'perfil', instagram: 'bio', whatsapp: 'mensaje' }[origen]
  return `${base.replace(/\/$/, '')}/?utm_source=${origen}&utm_medium=${medio}`
}

function Copiar({ texto, etiqueta }: { texto: string; etiqueta: string }) {
  const [ok, setOk] = useState(false)
  const copiar = async () => {
    try { await navigator.clipboard.writeText(texto) } catch {
      const t = document.createElement('textarea'); t.value = texto; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove()
    }
    setOk(true); setTimeout(() => setOk(false), 2000)
  }
  return <button type="button" onClick={copiar} className="shrink-0 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-secondary hover:border-border-strong hover:text-foreground">{ok ? '¡Copiado!' : etiqueta}</button>
}

function Liga({ titulo, url }: { titulo: string; url: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-3">
      <p className="text-xs text-muted">{titulo}</p>
      <div className="mt-1.5 flex items-center gap-2"><code className="min-w-0 flex-1 break-all text-xs text-foreground">{url}</code><Copiar texto={url} etiqueta="Copiar" /></div>
    </div>
  )
}

/**
 * Guía para poner el botón de pedir de la tienda en el perfil de Google y en Instagram. Con las ligas ya armadas (y marcadas por origen) y los pasos que SÍ están al alcance
 * de cualquier negocio. Google e Instagram cambian sus pantallas seguido y su botón de "Pedir" depende de sus socios: por eso la guía dice dónde pegar la liga y no promete un botón.
 */
export function GuiaVisibilidad() {
  const base = typeof window === 'undefined' ? '' : `${window.location.origin}${withBase('')}`
  const google = ligaConOrigen(base, 'google'), insta = ligaConOrigen(base, 'instagram'), wa = ligaConOrigen(base, 'whatsapp')
  const bio = 'Pide directo 👇 sin comisiones'
  return (
    <main className="mx-auto max-w-3xl space-y-8 px-4 py-6">
      <header>
        <h1 className="font-display text-[1.625rem] font-bold leading-none text-foreground">Que te encuentren y pidan directo</h1>
        <p className="mt-2 text-sm text-secondary">Pon la liga de tu tienda donde tus clientes ya te buscan. Cada liga lleva una marca para que sepas de dónde llegan; el cliente no ve nada distinto.</p>
      </header>

      <section className="space-y-3" aria-label="Tus ligas">
        <h2 className="text-lg font-semibold text-foreground">1. Tus ligas</h2>
        <Liga titulo="Para tu perfil de Google" url={google} />
        <Liga titulo="Para la bio de Instagram" url={insta} />
        <Liga titulo="Para WhatsApp y mensajes" url={wa} />
        <p className="text-xs text-muted">¿Prefieres un cartel o un sticker? El QR de tu tienda está en <Link href="/admin/qr" className="underline">QR</Link> y en el <Link href="/admin/kit" className="underline">Kit</Link>.</p>
      </section>

      <section className="space-y-3" aria-label="Google">
        <h2 className="text-lg font-semibold text-foreground">2. En Google (Perfil de Negocio)</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-secondary">
          <li>Busca tu negocio en Google estando con la cuenta que lo administra y toca <strong className="text-foreground">Editar perfil</strong>.</li>
          <li>Entra a <strong className="text-foreground">Información de la empresa</strong>, luego a <strong className="text-foreground">Contacto</strong>.</li>
          <li>En <strong className="text-foreground">Enlace al menú</strong> pega la liga de Google de arriba y guarda. Ahí quien te busca en Google o Maps ve tu menú y entra a pedir directo.</li>
          <li>Si tu perfil tiene el campo <strong className="text-foreground">Sitio web</strong> vacío o apunta a otro lado, puedes pegar también la misma liga.</li>
        </ol>
        <p className="text-xs text-muted">Google muestra el botón de <em>Pedir en línea</em> solo con sus socios de pedidos; una liga propia entra como enlace de menú. Si cambió algún nombre en tu pantalla, busca la palabra “menú” o “enlace” en las opciones de tu perfil.</p>
      </section>

      <section className="space-y-3" aria-label="Instagram">
        <h2 className="text-lg font-semibold text-foreground">3. En Instagram</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-secondary">
          <li>En tu perfil toca <strong className="text-foreground">Editar perfil</strong> y en <strong className="text-foreground">Enlaces</strong> agrega la liga de Instagram de arriba (usa una cuenta profesional o de empresa).</li>
          <li>En tu bio escribe una frase corta que invite a pedir. Por ejemplo: <span className="text-foreground">{bio}</span> <Copiar texto={bio} etiqueta="Copiar frase" /></li>
          <li>En una historia, agrega el sticker de <strong className="text-foreground">Enlace</strong> con esa misma liga y guárdala en un destacado llamado “Pedir”.</li>
        </ol>
        <p className="text-xs text-muted">El botón de acción “Pedir comida” de Instagram también depende de sus socios de pedidos y de tu país; con la liga en la bio y en el destacado ya cubres lo esencial. Verifica los nombres exactos en tu app.</p>
      </section>
    </main>
  )
}

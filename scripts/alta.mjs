#!/usr/bin/env node
// Alta automática: convierte una solicitud de axrobles.com/empezar en los archivos de la tienda.
// Uso: npm run alta -- solicitud.json [carpeta-salida]
// Lee un JSON (la solicitud o el envío exportado del formulario de Netlify) y escribe
// tenants/<subdominio>/{business,hours,menu,brand}.json, el logo en public/images/brand/ y reporte.md.
// No manda nada ni toca la base. Solo descarga el logo que el restaurante subió al formulario.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { provisionar, solicitudDesdeJson, reporteAlta } from '../src/lib/onboarding/alta.ts'

const [entrada, salidaBase = 'tenants'] = process.argv.slice(2)
if (!entrada) {
  console.error('Uso: npm run alta -- solicitud.json [carpeta-salida]')
  process.exit(2)
}
const r = provisionar(solicitudDesdeJson(JSON.parse(readFileSync(entrada, 'utf8'))))
const carpeta = resolve(salidaBase, r.slug || 'sin-nombre')
mkdirSync(carpeta, { recursive: true })
const json = (o) => JSON.stringify(o, null, 2) + '\n'
writeFileSync(join(carpeta, 'reporte.md'), reporteAlta(r))
if (r.listo) {
  writeFileSync(join(carpeta, 'business.json'), json(r.negocio))
  writeFileSync(join(carpeta, 'hours.json'), json(r.horario))
  writeFileSync(join(carpeta, 'menu.json'), json(r.menu))
  writeFileSync(join(carpeta, 'brand.json'), json(r.marca))
  if (r.logoUrl && r.marca.logo) {
    try {
      const res = await fetch(r.logoUrl)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const destino = join(carpeta, 'public', r.marca.logo.src)
      mkdirSync(dirname(destino), { recursive: true })
      writeFileSync(destino, Buffer.from(await res.arrayBuffer()))
    } catch (e) {
      console.error(`No se pudo descargar el logo (${e.message}); bájalo a mano a public${r.marca.logo.src}.`)
    }
  }
  writeFileSync(join(carpeta, 'alta.json'), json({ slug: r.slug, subdominio: r.subdominio, plan: r.plan, aceptaWhatsapp: r.aceptaWhatsapp, pendientes: r.pendientes }))
}
console.log(reporteAlta(r))
process.exit(r.listo ? 0 : 1)

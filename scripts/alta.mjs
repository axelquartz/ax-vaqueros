#!/usr/bin/env node
// Alta automática: convierte una solicitud de axrobles.com/empezar en los archivos de la tienda.
// Uso: npm run alta -- solicitud.json [carpeta-salida]
// Lee un JSON (la solicitud o el envío exportado del formulario de Netlify) y escribe
// tenants/<subdominio>/{business,hours,menu}.json y reporte.md. No manda nada ni toca la base.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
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
  writeFileSync(join(carpeta, 'alta.json'), json({ slug: r.slug, subdominio: r.subdominio, plan: r.plan, aceptaWhatsapp: r.aceptaWhatsapp, pendientes: r.pendientes }))
}
console.log(reporteAlta(r))
process.exit(r.listo ? 0 : 1)

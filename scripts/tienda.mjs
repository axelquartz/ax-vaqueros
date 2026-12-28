#!/usr/bin/env node
// Tienda sola: crea la tienda de un restaurante a partir de su alta lista.
//
//   npm run tienda -- tenants/<subdominio>               plan + carpeta lista en ../ax-tiendas/<subdominio>
//   npm run tienda -- tenants/<subdominio> --compilar    además compila la tienda para revisar que funciona
//   AX_PUBLICAR=si NETLIFY_AUTH_TOKEN=… npm run tienda -- tenants/<subdominio> --publicar
//                                                         crea el sitio en Netlify y lo publica
//
// Sin --publicar no llama a Netlify, no publica, no manda mensajes y no cobra.
// Variables de la tienda que no calcula el script se pasan como TIENDA_<NOMBRE> (por ejemplo
// TIENDA_MERCADOPAGO_ACCESS_TOKEN); nunca se imprimen ni se escriben en disco.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync, cpSync, rmSync } from 'node:fs'
import { join, resolve, dirname, relative } from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { planTienda, reportePlan } from '../src/lib/onboarding/tienda.ts'

const args = process.argv.slice(2)
const carpetaAlta = args.find(a => !a.startsWith('--'))
const compilar = args.includes('--compilar')
const publicar = args.includes('--publicar')
if (!carpetaAlta) {
  console.error('Uso: npm run tienda -- tenants/<subdominio> [--compilar] [--publicar]')
  process.exit(2)
}

const raiz = resolve(dirname(new URL(import.meta.url).pathname), '..')
const alta = resolve(carpetaAlta)
const leer = (n) => { const p = join(alta, n); return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null }
const listar = (dir, base = dir) => !existsSync(dir) ? [] : readdirSync(dir).flatMap(n => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? listar(p, base) : [relative(base, p)]
})

const entorno = Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('TIENDA_')))
if (publicar) {
  // Llaves push propias de la tienda, solo en memoria
  const webpush = (await import('web-push')).default
  const { publicKey, privateKey } = webpush.generateVAPIDKeys()
  entorno.TIENDA_NEXT_PUBLIC_VAPID_PUBLIC_KEY = publicKey
  entorno.TIENDA_VAPID_PRIVATE_KEY = privateKey
  // Secreto propio de la tienda para el resumen semanal (solo en memoria)
  entorno.TIENDA_CRON_SECRET = (await import('node:crypto')).randomBytes(24).toString('hex')
}

// Ubicación del local: TIENDA_COORDS="lat,lng" o búsqueda de la dirección en OpenStreetMap (Photon, sin llave)
async function ubicar(direccion) {
  if (process.env.TIENDA_COORDS) {
    const [lat, lng] = process.env.TIENDA_COORDS.split(',').map(Number)
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null
  }
  if (!direccion) return null
  try {
    const res = await fetch(`https://photon.komoot.io/api/?limit=1&lang=es&q=${encodeURIComponent(direccion)}`, { signal: AbortSignal.timeout(8000) })
    const [lng, lat] = (await res.json()).features?.[0]?.geometry?.coordinates ?? []
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null
  } catch { return null }
}
const business = leer('business.json')
const plan = planTienda({
  alta: leer('alta.json'), business, hours: leer('hours.json'),
  menu: leer('menu.json'), brand: leer('brand.json'), publicos: listar(alta).filter(p => p.startsWith('public/')),
  ordersBase: JSON.parse(readFileSync(join(raiz, 'src/data/orders.json'), 'utf8')),
  coords: business?.coords ? null : await ubicar(business?.address),
}, entorno)
console.log(reportePlan(plan))
if (!plan.listo) process.exit(1)

// 1. Carpeta de la tienda: el código actual de este repositorio (sin sus pruebas) con los datos del restaurante encima
// Fuera del repositorio, para que Next no confunda la raíz del proyecto (TIENDAS_DIR la cambia)
const destino = join(process.env.TIENDAS_DIR ? resolve(process.env.TIENDAS_DIR) : resolve(raiz, '..', 'ax-tiendas'), plan.slug)
rmSync(destino, { recursive: true, force: true })
const archivos = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: raiz, encoding: 'utf8' })
  .split('\n').filter(f => f && !f.startsWith('tenants/') && !f.startsWith('src/__tests__/') && !/\.test\.m?[jt]sx?$/.test(f)
    && !plan.quitar.some(q => (q.endsWith('/') ? f.startsWith(q) : f === q)) && existsSync(join(raiz, f)))
for (const f of archivos) { mkdirSync(dirname(join(destino, f)), { recursive: true }); cpSync(join(raiz, f), join(destino, f)) }
for (const [f, contenido] of Object.entries(plan.datos)) writeFileSync(join(destino, f), JSON.stringify(contenido, null, 2) + '\n')
for (const [f, texto] of Object.entries(plan.generados)) { mkdirSync(dirname(join(destino, f)), { recursive: true }); writeFileSync(join(destino, f), texto) }
for (const f of plan.copiarPublicos) { mkdirSync(dirname(join(destino, f)), { recursive: true }); cpSync(join(alta, f), join(destino, f)) }
writeFileSync(join(destino, 'TIENDA.md'), reportePlan(plan))
console.log(`Carpeta de la tienda lista: ${relative(process.cwd(), destino) || destino}`)

// 2. Compilar para comprobar que la tienda arranca con estos datos
if (compilar || publicar) {
  // Instalación propia de la carpeta: Next no compila con node_modules enlazado desde fuera
  let ci = spawnSync('npm', ['ci', '--no-audit', '--no-fund', '--prefer-offline'], { cwd: destino, stdio: 'ignore' })
  // Si el package-lock no está al día, npm ci se niega; npm install lo resuelve como en Netlify
  if (ci.status !== 0) ci = spawnSync('npm', ['install', '--no-audit', '--no-fund', '--prefer-offline'], { cwd: destino, stdio: 'inherit' })
  if (ci.status !== 0) { console.error('No se pudieron instalar las dependencias de la tienda.'); process.exit(1) }
  const r = spawnSync('npx', ['next', 'build'], { cwd: destino, stdio: 'inherit', env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } })
  if (r.status !== 0) { console.error('La tienda no compiló; no se publica.'); process.exit(1) }
  console.log('La tienda compiló.')
}

// 3. Publicar: solo con confirmación explícita
if (publicar) {
  if (process.env.AX_PUBLICAR !== 'si' || !process.env.NETLIFY_AUTH_TOKEN) {
    console.error('Para publicar hacen falta AX_PUBLICAR=si y NETLIFY_AUTH_TOKEN. No se publicó nada.')
    process.exit(3)
  }
  const valores = Object.fromEntries(plan.variables.filter(v => v.valor).map(v => [v.nombre, v.valor]))
  let siteId = null
  for (const [n, paso] of plan.netlify.entries()) {
    // El comando impreso oculta los secretos; aquí se pone el valor real
    const cmd = paso.comando.map((c, i) => (c === '<oculta>' ? valores[paso.comando[i - 1]] : c))
    console.log(`→ ${paso.descripcion}`)
    const env = { ...process.env, ...(siteId ? { NETLIFY_SITE_ID: siteId } : {}) }
    const r = spawnSync('npx', cmd, { cwd: destino, env, stdio: ['ignore', 'inherit', 'inherit'] })
    if (r.status !== 0) { console.error(`Falló: ${paso.descripcion}. Lo anterior quedó hecho; revisa en Netlify.`); process.exit(1) }
    if (n === 0) {
      const info = spawnSync('npx', ['netlify', 'api', 'getSite', '--data', JSON.stringify({ site_id: `${plan.nombreSitio}.netlify.app` })], { cwd: destino, encoding: 'utf8' })
      siteId = JSON.parse(info.stdout || '{}').id ?? null
      if (!siteId) { console.error('Se creó el sitio pero no pude leer su id; sigue a mano en Netlify.'); process.exit(1) }
    }
  }
  console.log(`Publicada en https://${plan.dominio}`)
}

// Pruebas de la tienda sola: npm run test:alta
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { provisionar, solicitudDesdeJson } from '../src/lib/onboarding/alta.ts'
import { planTienda, reportePlan, DATOS_NEUTROS, iconoSvg } from '../src/lib/onboarding/tienda.ts'

const ejemplo = () => {
  const r = provisionar(solicitudDesdeJson(JSON.parse(readFileSync(new URL('./ejemplos/solicitud-ejemplo.json', import.meta.url), 'utf8'))))
  return {
    alta: { slug: r.slug, subdominio: r.subdominio, plan: r.plan, aceptaWhatsapp: r.aceptaWhatsapp, pendientes: r.pendientes },
    business: r.negocio, hours: r.horario, menu: r.menu, brand: r.marca, publicos: [],
    ordersBase: JSON.parse(readFileSync(new URL('../src/data/orders.json', import.meta.url), 'utf8')),
  }
}

test('con el alta de ejemplo queda lista para crear, sin tomar pedidos todavía', () => {
  const p = planTienda(ejemplo())
  assert.deepEqual(p.errores, [])
  assert.equal(p.listo, true)
  assert.equal(p.tomaPedidos, false)
  assert.equal(p.dominio, 'brasa-burger.axrobles.com')
  assert.equal(p.nombreSitio, 'axt-brasa-burger')
  assert.equal(p.negocio, 'Brasa Burger')
  assert.ok(p.avisos.some(a => /no toma pedidos/.test(a)))
})

test('reemplaza los datos del restaurante y apaga los de Vaquero', () => {
  const p = planTienda(ejemplo())
  for (const f of ['business', 'hours', 'menu', 'brand']) assert.ok(p.datos[`src/data/${f}.json`], f)
  for (const f of Object.keys(DATOS_NEUTROS)) assert.deepEqual(p.datos[f], DATOS_NEUTROS[f])
  assert.equal(p.datos['src/data/topBanner.json'].active, false)
  assert.deepEqual(p.datos['src/data/upsell.json'].productIds, [])
})

test('con base y Mercado Pago del restaurante ya toma pedidos', () => {
  const entorno = {
    TIENDA_NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co', TIENDA_NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'pub',
    TIENDA_SUPABASE_SECRET_KEY: 's1', TIENDA_MERCADOPAGO_ACCESS_TOKEN: 's2',
    TIENDA_NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY: 'pk', TIENDA_MERCADOPAGO_WEBHOOK_SECRET: 's3',
  }
  const p = planTienda(ejemplo(), entorno)
  assert.equal(p.tomaPedidos, true)
  const texto = reportePlan(p) + JSON.stringify(p.netlify)
  for (const secreto of ['s1', 's2', 's3']) assert.ok(!texto.includes(`"${secreto}"`), secreto)
  assert.ok(p.netlify.some(s => s.comando.includes('<oculta>')))
})

test('los pasos de Netlify crean, configuran, publican y conectan el dominio, en ese orden', () => {
  const p = planTienda(ejemplo())
  const n = p.netlify.map(s => s.comando[1])
  assert.equal(n[0], 'sites:create')
  assert.equal(n.at(-2), 'deploy')
  assert.equal(n.at(-1), 'api')
  assert.match(p.netlify.at(-1).comando.at(-1), /brasa-burger\.axrobles\.com/)
})

test('sin alta.json o sin menú no se crea', () => {
  const e = ejemplo()
  assert.equal(planTienda({ ...e, alta: null }).listo, false)
  assert.equal(planTienda({ ...e, menu: { products: [] } }).listo, false)
  assert.match(planTienda({ ...e, alta: { ...e.alta, slug: 'Mal Slug' } }).errores.join(), /no es válido/)
  assert.match(reportePlan(planTienda({ ...e, alta: null })), /No se puede crear/)
})

test('avisa si el logo no se descargó', () => {
  const e = ejemplo()
  const conLogo = { ...e, brand: { ...e.brand, logo: { src: '/images/brand/logo-brasa.png' } } }
  assert.ok(planTienda(conLogo).avisos.some(a => /no se descargó/.test(a)))
  const p = planTienda({ ...conLogo, publicos: ['public/images/brand/logo-brasa.png'] })
  assert.ok(!p.avisos.some(a => /no se descargó/.test(a)))
  assert.deepEqual(p.copiarPublicos, ['public/images/brand/logo-brasa.png'])
})

test('completa la ubicación y quita los pedidos de muestra; Recoger y mesa no ofrece domicilio', () => {
  const e = ejemplo()
  const p = planTienda(e)
  const neg = p.datos['src/data/business.json']
  assert.deepEqual(neg.coords, { lat: 20.6767, lng: -103.3475 })
  assert.ok(p.avisos.some(a => /ubicar la dirección/.test(a)))
  assert.deepEqual(p.datos['src/data/orders.json'].orders, [])
  assert.ok(p.datos['src/data/orders.json'].deliveryMethods.some(m => m.id === 'delivery'))
  const ubicada = planTienda({ ...e, coords: { lat: 20.7, lng: -103.4 } })
  assert.deepEqual(ubicada.datos['src/data/business.json'].coords, { lat: 20.7, lng: -103.4 })
  const recoger = planTienda({ ...e, alta: { ...e.alta, plan: 'recoger' } })
  assert.deepEqual(recoger.datos['src/data/orders.json'].deliveryMethods.map(m => m.id), ['pickup', 'table'])
})

test('sin logo usa el nombre como logo, un ícono propio y deja fuera las fotos de Vaquero', () => {
  const p = planTienda(ejemplo())
  assert.equal(p.datos['src/data/brand.json'].logoTexto, true)
  assert.equal(p.datos['src/data/brand.json'].iconoSvg, true)
  assert.match(p.generados['src/app/icon.svg'], />B<\/text>/)
  assert.ok(p.quitar.includes('public/images/'))
  assert.ok(p.quitar.includes('src/app/icon.png'))
  const conLogo = planTienda({ ...ejemplo(), brand: { ...ejemplo().brand, logo: { src: '/images/brand/x.png' } }, publicos: ['public/images/brand/x.png'] })
  assert.equal(conLogo.datos['src/data/brand.json'].logoTexto, false)
  assert.match(iconoSvg('<Tacos & Co>', 'rojo'), /&lt;/)
})

test('la tienda nueva enciende las funciones nuevas y recibe un secreto propio para el resumen semanal', () => {
  const sin = planTienda(ejemplo())
  assert.equal(sin.variables.find(x => x.nombre === 'NEXT_PUBLIC_FUNCIONES_NUEVAS')?.valor, '1')
  assert.equal(sin.variables.find(x => x.nombre === 'CRON_SECRET')?.valor, undefined) // se genera al publicar, nunca viene en el plan
  const con = planTienda(ejemplo(), { TIENDA_CRON_SECRET: 'secreto-generado-1234567890' })
  const cmd = con.netlify.find(c => c.comando.includes('CRON_SECRET'))
  assert.ok(cmd, 'se configura en Netlify'); assert.ok(cmd.comando.includes('<oculta>') && cmd.comando.includes('--secret'), 'como secreto, sin imprimirlo')
  assert.ok(!reportePlan(con).includes('secreto-generado-1234567890'), 'el valor nunca aparece en el reporte')
})

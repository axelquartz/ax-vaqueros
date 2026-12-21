// Pruebas de la capa de marca y su paso por el alta. Corren con Node, sin instalar dependencias: npm run test:alta
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { hexValido, paletaDesde, contraste, cssDeMarca, colorDominante, codigoCuponValido } from '../src/lib/brand.ts'
import { provisionar, solicitudDesdeJson } from '../src/lib/onboarding/alta.ts'

test('hexValido normaliza y rechaza basura', () => {
  assert.equal(hexValido('#c49b6c'), '#C49B6C')
  assert.equal(hexValido('f80'), '#FF8800')
  assert.equal(hexValido('rojo'), null)
  assert.equal(hexValido(null), null)
})

test('paletaDesde deja un color claro como está y aclara uno oscuro hasta que se lea', () => {
  const dorado = paletaDesde('#C49B6C')
  assert.equal(dorado.brand, '#C49B6C')
  assert.equal(dorado.ajustado, false)
  const azulMarino = paletaDesde('#0B1F4D')
  assert.equal(azulMarino.ajustado, true)
  assert.ok(contraste(azulMarino.brand, '#28211B') >= 4.5)
  // El texto casi negro de los botones también se lee sobre el color de marca
  assert.ok(contraste(azulMarino.brand, '#14100D') >= 4.5)
  assert.ok(contraste(paletaDesde('#B3001B').brand, '#14100D') >= 4.5)
})

test('cssDeMarca solo escribe variables cuando hay color', () => {
  assert.equal(cssDeMarca({ color: null }), '')
  assert.match(cssDeMarca({ color: '#E63946' }), /^:root\{--brand:#[0-9A-F]{6};--brand-light:#[0-9A-F]{6};--brand-muted:#[0-9A-F]{6};\}$/)
})

test('colorDominante ignora transparentes, blancos, negros y grises', () => {
  const px = (r, g, b, a = 255, n = 1) => Array.from({ length: n }, () => [r, g, b, a]).flat()
  const logo = [...px(255, 255, 255, 255, 50), ...px(0, 0, 0, 255, 30), ...px(128, 128, 128, 255, 20), ...px(220, 40, 40, 0, 99), ...px(230, 57, 70, 255, 10), ...px(30, 90, 200, 255, 4)]
  assert.equal(colorDominante(logo), '#E63946')
  assert.equal(colorDominante(px(255, 255, 255, 255, 10)), null)
})

test('codigoCuponValido sigue las reglas del panel de promociones', () => {
  assert.ok(codigoCuponValido('PIDEDIRECTO'))
  assert.ok(!codigoCuponValido('pide directo'))
})

test('el alta arma la marca con el logo y el color del formulario', () => {
  const base = JSON.parse(readFileSync(new URL('./ejemplos/solicitud-ejemplo.json', import.meta.url), 'utf8'))
  const r = provisionar({ ...base, logo: 'https://files.example/uploads/logo.PNG?x=1', color: '#0b1f4d' })
  assert.equal(r.listo, true)
  assert.deepEqual(r.marca.logo, { src: '/images/brand/logo.png', alt: base.negocio })
  assert.equal(r.marca.color, '#0B1F4D')
  assert.equal(r.marca.titulo, `${base.negocio} — Pide en línea`)
  assert.ok(r.avisos.some(a => a.includes('se aclaró')))
  assert.equal(r.logoUrl, 'https://files.example/uploads/logo.PNG?x=1')
})

test('sin logo ni color el alta queda lista con la paleta original y lo anota como pendiente', () => {
  const base = JSON.parse(readFileSync(new URL('./ejemplos/solicitud-ejemplo.json', import.meta.url), 'utf8'))
  const r = provisionar({ ...base, logo: '', color: 'nada' })
  assert.equal(r.listo, true)
  assert.equal(r.marca.logo, null)
  assert.equal(r.marca.color, null)
  assert.ok(r.pendientes.some(p => p.startsWith('Logo del restaurante')))
  assert.ok(r.avisos.some(a => a.includes('no es un hex válido')))
})

test('solicitudDesdeJson toma el logo del archivo que guarda Netlify', () => {
  const s = solicitudDesdeJson({ data: { negocio: 'X', color: '#123456', logo: { url: 'https://netlify.example/logo.png', filename: 'logo.png' } } })
  assert.equal(s.logo, 'https://netlify.example/logo.png')
  assert.equal(s.color, '#123456')
})

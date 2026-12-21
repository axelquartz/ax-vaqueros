// Pruebas del alta automática. Corren con Node, sin instalar dependencias: npm run test:alta
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  slugify, validarSubdominio, normalizarWhatsapp, normalizarPrecio, parseCsv, parseOpciones,
  menuDesdeCsv, parseHorario, provisionar, solicitudDesdeJson, reporteAlta,
} from '../src/lib/onboarding/alta.ts'

test('slugify quita acentos, símbolos y recorta', () => {
  assert.equal(slugify('Café Grano & Pan'), 'cafe-grano-y-pan')
  assert.equal(slugify('  ¡Tacos "El Güero"!  '), 'tacos-el-guero')
  assert.ok(slugify('x'.repeat(50)).length <= 30)
})

test('validarSubdominio rechaza cortos, reservados y raros', () => {
  assert.equal(validarSubdominio('brasa-burger'), null)
  assert.match(validarSubdominio('ab'), /3 letras/)
  assert.match(validarSubdominio('admin'), /reservado/)
  assert.match(validarSubdominio('-malo'), /letras/)
})

test('normalizarWhatsapp deja 52 + 10 dígitos', () => {
  assert.equal(normalizarWhatsapp('33 1234 5678'), '523312345678')
  assert.equal(normalizarWhatsapp('+52 1 33 1234 5678'), '523312345678')
  assert.equal(normalizarWhatsapp('+52 (33) 1234-5678'), '523312345678')
  assert.equal(normalizarWhatsapp('12345'), null)
})

test('normalizarPrecio entiende formatos comunes', () => {
  assert.equal(normalizarPrecio('$1,250.50'), 1250.5)
  assert.equal(normalizarPrecio('89'), 89)
  assert.equal(normalizarPrecio('1.250'), 1250)
  assert.equal(normalizarPrecio('12,5'), 12.5)
  assert.equal(normalizarPrecio('1.250,75'), 1250.75)
  assert.equal(normalizarPrecio('89 MXN'), 89)
  assert.equal(normalizarPrecio('gratis'), null)
})

test('parseCsv maneja comillas, saltos dentro de comillas y punto y coma', () => {
  assert.deepEqual(parseCsv('a,b\n"x, y","línea\nnueva"\n'), [['a', 'b'], ['x, y', 'línea\nnueva']])
  assert.deepEqual(parseCsv('\uFEFFa;b\r\n1;2\r\n'), [['a', 'b'], ['1', '2']])
  assert.deepEqual(parseCsv('a,b\n"di ""hola""",2'), [['a', 'b'], ['di "hola"', '2']])
})

test('parseOpciones lee obligatorios, varios y precios extra', () => {
  const { grupos, errores } = parseOpciones('Sabor*: BBQ, Búfalo | Extras (varios): Queso +15, Tocino +$20.50')
  assert.deepEqual(errores, [])
  assert.equal(grupos[0].label, 'Sabor')
  assert.equal(grupos[0].required, true)
  assert.equal(grupos[0].multi, false)
  assert.deepEqual(grupos[0].options.map(o => o.id), ['bbq', 'bufalo'])
  assert.equal(grupos[1].multi, true)
  assert.equal(grupos[1].required, false)
  assert.deepEqual(grupos[1].options.map(o => o.price), [15, 20.5])
  assert.equal(parseOpciones('sin formato').errores.length, 1)
})

test('menuDesdeCsv arma categorías, comparte grupos iguales y separa los distintos', () => {
  const csv = [
    'Categoría,Producto,Descripción,Precio,Opciones,Foto',
    'Alitas,Alitas 10 pz,,169,"Sabor*: BBQ, Búfalo",https://ejemplo.com/a.jpg',
    'Alitas,Boneless,,159,"Sabor*: BBQ, Búfalo",',
    'Bebidas,Refresco,,30,"Sabor*: Cola, Limón",foto.jpg',
    'Bebidas,Refresco,,35,,',
  ].join('\n')
  const { menu, errores, avisos } = menuDesdeCsv(csv)
  assert.deepEqual(errores, [])
  assert.deepEqual(menu.categories.map(c => c.id), ['todos', 'alitas', 'bebidas'])
  assert.equal(menu.categories[2].emoji, '🥤')
  assert.deepEqual(Object.keys(menu.variants), ['sabor', 'sabor_2'])
  assert.deepEqual(menu.products.map(p => p.id), ['alitas-10-pz', 'boneless', 'refresco', 'refresco-2'])
  assert.deepEqual(menu.products[2].variantGroups, ['sabor_2'])
  assert.equal(menu.products[0].featured, true)
  assert.equal(menu.products[2].image, null)
  assert.ok(avisos.some(a => /no es un enlace https/.test(a)))
})

test('menuDesdeCsv reporta filas malas sin tirar el resto', () => {
  const { menu, errores } = menuDesdeCsv('categoria,producto,precio\nA,Uno,10\nA,,20\nA,Tres,caro\n')
  assert.equal(menu.products.length, 1)
  assert.deepEqual(errores.map(e => e.fila), [3, 4])
  assert.match(menuDesdeCsv('producto,precio\nUno,10').errores[0].mensaje, /categoria/)
})

test('parseHorario entiende rangos, "y", cerrado y am/pm', () => {
  const { horario, errores } = parseHorario('Mar-Vie 13:00-22:00; Sáb y Dom 12:00-23:00; Lun cerrado')
  assert.deepEqual(errores, [])
  const h = Object.fromEntries(horario.schedule.map(d => [d.day, [d.open, d.close]]))
  assert.deepEqual(h[1], [null, null])
  assert.deepEqual(h[2], ['13:00', '22:00'])
  assert.deepEqual(h[0], ['12:00', '23:00'])
  const b = parseHorario('lunes a viernes de 1pm a 10pm')
  assert.deepEqual(b.errores, [])
  assert.deepEqual([b.horario.schedule[3].open, b.horario.schedule[3].close], ['13:00', '22:00'])
  assert.equal(b.horario.schedule[6].open, null)
  assert.equal(parseHorario('Abierto 24 horas').horario.alwaysOpen, true)
  assert.equal(parseHorario('cuando se puede').errores.length, 1)
  const fds = parseHorario('Vie-Lun 18:00-2:00')
  assert.deepEqual(fds.horario.schedule.filter(d => d.open).map(d => d.day).sort(), [0, 1, 5, 6])
})

test('provisionar con la solicitud de ejemplo queda lista sin intervención', () => {
  const s = JSON.parse(readFileSync(new URL('./ejemplos/solicitud-ejemplo.json', import.meta.url), 'utf8'))
  const r = provisionar(solicitudDesdeJson(s))
  assert.deepEqual(r.errores, [])
  assert.equal(r.listo, true)
  assert.equal(r.slug, 'brasa-burger')
  assert.equal(r.subdominio, 'brasa-burger.axrobles.com')
  assert.equal(r.negocio.whatsapp, '523312345678')
  assert.equal(r.negocio.phone, '+52 33 1234 5678')
  assert.equal(r.menu.products.length, 4)
  assert.equal(r.aceptaWhatsapp, true)
  assert.ok(r.pendientes.some(p => /Zonas/.test(p)))
  assert.match(reporteAlta(r), /Lista para crear en brasa-burger\.axrobles\.com/)
})

test('provisionar junta todos los errores de una solicitud incompleta', () => {
  const r = provisionar({ negocio: 'Ab', plan: 'otro', direccion: '', whatsapp: '123', correo: 'x', horario: '', menuCsv: '' })
  assert.equal(r.listo, false)
  const campos = r.errores.map(e => e.campo).sort()
  for (const c of ['correo', 'direccion', 'horario', 'menu', 'plan', 'subdominio', 'whatsapp']) assert.ok(campos.includes(c), c)
  assert.equal(r.aceptaWhatsapp, false)
})

test('solicitudDesdeJson acepta el envío de Netlify Forms', () => {
  const s = solicitudDesdeJson({ data: { negocio: 'X', aceptaWhatsapp: 'on', plan: 'recoger' } })
  assert.equal(s.negocio, 'X')
  assert.equal(provisionar(s).aceptaWhatsapp, true)
})

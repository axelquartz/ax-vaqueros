import { describe, expect, it } from 'vitest'
import { catalogo, agotada, leyendaExistencias, piezaPorId, piezasDe, precioDesde, rutaFoto, variantePorId } from '@/tienda-muestra/lib/catalogo'
import { EMPAQUE_REGALO, agregar, alternarRegalo, cambiarCantidad, numeroDePedido, quitar, resumir } from '@/tienda-muestra/lib/carrito'
import { CUPON_EJEMPLO, aplicarCupon } from '@/tienda-muestra/lib/cupon'
import { ENVIO_LOCAL, cotizarEnvio, esAreaGuadalajara } from '@/tienda-muestra/lib/envio'
import brand from '@/tienda-muestra/data/brand.json'
import type { Linea } from '@/tienda-muestra/tipos'

describe('catálogo de muestra', () => {
  it('tiene 12 piezas en 4 colecciones, 3 por colección, con 3 fotos cada una', () => {
    expect(catalogo.piezas).toHaveLength(12)
    expect(catalogo.colecciones.map(c => c.id)).toEqual(['aretes', 'collares', 'pulseras', 'bolsas'])
    for (const c of catalogo.colecciones) expect(piezasDe(c.id)).toHaveLength(3)
    for (const p of catalogo.piezas) {
      expect(Object.keys(p.fotos)).toEqual(['producto', 'detalle', 'puesta'])
      expect(p.materiales.length).toBeGreaterThan(0); expect(p.medidas).toBeTruthy(); expect(p.pesoG).toBeGreaterThan(0)
    }
  })
  it('los identificadores son únicos y cada variante trae precio y existencias', () => {
    expect(new Set(catalogo.piezas.map(p => p.id)).size).toBe(12)
    for (const p of catalogo.piezas) {
      expect(new Set(p.variantes.map(v => v.id)).size).toBe(p.variantes.length)
      for (const v of p.variantes) { expect(v.precio).toBeGreaterThan(0); expect(Number.isInteger(v.existencias)).toBe(true) }
    }
  })
  it('hay al menos una variante agotada y una con pocas existencias', () => {
    const vs = catalogo.piezas.flatMap(p => p.variantes)
    expect(vs.some(v => v.existencias === 0)).toBe(true)
    expect(vs.some(v => v.existencias > 0 && v.existencias <= 5)).toBe(true)
    expect(catalogo.piezas.some(agotada)).toBe(false) // ninguna pieza entera agotada
  })
  it('la leyenda de existencias es de ejemplo y no inventa nada', () => {
    expect(leyendaExistencias(0)).toBe('Agotada'); expect(leyendaExistencias(3)).toBe('Quedan 3'); expect(leyendaExistencias(1)).toBe('Queda 1'); expect(leyendaExistencias(6)).toBeNull()
  })
  it('las rutas de foto son predecibles', () => { expect(rutaFoto({ id: 'collar-luna' }, 'puesta')).toBe('/images/tienda-muestra/collar-luna-puesta.webp') })
  it('no trae reseñas, vendidos, teléfonos ni direcciones', () => {
    const texto = JSON.stringify([catalogo, brand]).toLowerCase()
    for (const palabra of ['reseña', 'vendid', 'calificaci', 'estrellas', 'tel.', 'whatsapp', 'calle ', 'col. ']) expect(texto).not.toContain(palabra)
  })
  it('la marca es provisional y trae el aviso, la etiqueta y el botón exigidos', () => {
    expect(brand.nombre).toBe('Ax Joyas')
    expect(brand.barra).toBe('Tienda de muestra hecha por Ax Robles. No vende productos reales.')
    expect(brand.etiquetaFoto).toBe('Foto de muestra'); expect(brand.cta.texto).toBe('Quiero una tienda así'); expect(brand.cta.url).toMatch(/^https:\/\/axrobles\.com/)
  })
})

describe('variantes con precio propio', () => {
  it('cada variante cobra su precio y el desde toma la más barata que hay', () => {
    const g = piezaPorId('aretes-gota')!
    expect(variantePorId(g, 'laton')!.precio).toBe(390); expect(variantePorId(g, 'plata')!.precio).toBe(590)
    expect(precioDesde(g)).toBe(390)
    const l = [...agregar([], 'aretes-gota', 'plata', 2)]
    expect(resumir(l).subtotal).toBe(1180)
  })
  it('el precio desde ignora una variante agotada más barata', () => {
    const aro = piezaPorId('aretes-aro')!
    expect(variantePorId(aro, 'cobre')!.existencias).toBe(0); expect(precioDesde(aro)).toBe(320)
  })
  it('largos distintos tienen precios distintos', () => {
    expect(resumir(agregar([], 'collar-luna', '40')).subtotal).toBe(520)
    expect(resumir(agregar([], 'collar-luna', '50')).subtotal).toBe(600)
  })
})

describe('existencias en el carrito', () => {
  it('no deja agregar una variante agotada', () => { expect(agregar([], 'aretes-aro', 'cobre')).toEqual([]) })
  it('no pasa de las existencias al agregar ni al subir la cantidad', () => {
    let l = agregar([], 'aretes-gota', 'plata', 2); l = agregar(l, 'aretes-gota', 'plata', 5)
    expect(l[0].cantidad).toBe(3)
    expect(cambiarCantidad(l, 'aretes-gota', 'plata', 9)[0].cantidad).toBe(3)
  })
  it('agregar la misma variante suma y variantes distintas son líneas distintas', () => {
    let l = agregar([], 'collar-luna', '40'); l = agregar(l, 'collar-luna', '40'); l = agregar(l, 'collar-luna', '45')
    expect(l.map(x => x.cantidad)).toEqual([2, 1])
  })
  it('cantidad 0 o quitar elimina la línea', () => {
    const l = agregar([], 'collar-luna', '40')
    expect(cambiarCantidad(l, 'collar-luna', '40', 0)).toEqual([]); expect(quitar(l, 'collar-luna', '40')).toEqual([])
  })
})

describe('empaque de regalo', () => {
  it('cuesta por pieza y solo en las líneas que lo piden', () => {
    let l = agregar([], 'pulsera-cuerda', '16', 2); l = agregar(l, 'collar-luna', '40')
    l = alternarRegalo(l, 'pulsera-cuerda', '16')
    const r = resumir(l)
    expect(r.empaque).toBe(EMPAQUE_REGALO * 2); expect(r.total).toBe(360 * 2 + 520 + EMPAQUE_REGALO * 2)
  })
  it('se puede quitar y no cambia el subtotal de piezas', () => {
    let l = alternarRegalo(agregar([], 'collar-luna', '40'), 'collar-luna', '40'); l = alternarRegalo(l, 'collar-luna', '40')
    expect(resumir(l).empaque).toBe(0); expect(resumir(l).subtotal).toBe(520)
  })
})

describe('cupón de ejemplo', () => {
  it('descuenta el porcentaje solo de las piezas, sin importar mayúsculas ni espacios', () => {
    expect(aplicarCupon(' muestra10 ', 1000)).toMatchObject({ valido: true, descuento: 100, codigo: CUPON_EJEMPLO.codigo })
  })
  it('rechaza un código desconocido y no descuenta', () => { expect(aplicarCupon('OTRO', 1000)).toMatchObject({ valido: false, descuento: 0 }) })
  it('vacío no dice nada y sin piezas no aplica', () => {
    expect(aplicarCupon('', 500).mensaje).toBe(''); expect(aplicarCupon('MUESTRA10', 0).valido).toBe(false)
  })
  it('no descuenta el empaque ni el envío', () => {
    let l = agregar([], 'collar-luna', '40'); l = alternarRegalo(l, 'collar-luna', '40')
    const r = resumir(l, 'MUESTRA10', '44100')
    expect(r.descuento).toBe(52); expect(r.total).toBe(520 + EMPAQUE_REGALO - 52 + ENVIO_LOCAL)
  })
})

describe('cotizador de envío de ejemplo', () => {
  it('área de Guadalajara: tarifa fija sin importar el peso', () => {
    for (const cp of ['44100', '44990', '45019', '45500']) expect(esAreaGuadalajara(cp)).toBe(true)
    expect(cotizarEnvio('44600', 100)).toMatchObject({ ok: true, zona: 'guadalajara', costo: ENVIO_LOCAL })
    expect(cotizarEnvio('44600', 3000)).toMatchObject({ ok: true, zona: 'guadalajara', costo: ENVIO_LOCAL })
  })
  it('fuera del área cobra por peso, contando la caja de envío', () => {
    expect(cotizarEnvio('64000', 100)).toMatchObject({ zona: 'nacional', costo: 129, pesoG: 140 })
    expect(cotizarEnvio('64000', 300)).toMatchObject({ costo: 159 })
    expect(cotizarEnvio('64000', 700)).toMatchObject({ costo: 199 })
    expect(cotizarEnvio('64000', 1500)).toMatchObject({ costo: 239 })
  })
  it('rechaza códigos postales inválidos y carrito vacío', () => {
    for (const cp of ['', '123', '1234a', '123456']) expect(cotizarEnvio(cp, 100).ok).toBe(false)
    expect(cotizarEnvio('44100', 0).ok).toBe(false)
  })
  it('el resumen suma el envío solo cuando hay código postal válido', () => {
    const l = agregar([], 'bolsa-tote', 'natural')
    expect(resumir(l).envio).toBeNull(); expect(resumir(l).total).toBe(1150)
    expect(resumir(l, '', '64000').total).toBe(1150 + 199) // 520 g + 40 g de caja
    expect(resumir(l, '', '12').total).toBe(1150)
  })
})

describe('número de pedido de ejemplo', () => {
  const l: Linea[] = agregar([], 'collar-luna', '40')
  it('es estable para el mismo carrito, distinto para otro, y dice que es de muestra', () => {
    expect(numeroDePedido(l)).toBe(numeroDePedido(agregar([], 'collar-luna', '40')))
    expect(numeroDePedido(l)).not.toBe(numeroDePedido(agregar([], 'collar-luna', '45')))
    expect(numeroDePedido(l)).toMatch(/^AXJ-MUESTRA-\d{5}$/)
  })
})

describe('fotos de la tienda de muestra', () => {
  it('cada foto de las 9 piezas con fotos existe en public y la portada también', async () => {
    const fs = await import('node:fs'), path = await import('node:path')
    const conFotos = catalogo.piezas.filter(p => p.coleccion !== 'bolsas')
    expect(conFotos).toHaveLength(9)
    for (const p of conFotos) for (const v of ['producto', 'detalle', 'puesta'] as const) expect(fs.existsSync(path.join(process.cwd(), 'public', rutaFoto(p, v))), `${p.id}-${v}`).toBe(true)
    expect(fs.existsSync(path.join(process.cwd(), 'public/images/tienda-muestra/portada.webp'))).toBe(true)
  })
})

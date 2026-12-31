// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { gzipSync } from 'node:zlib'
import { sanearServicios } from '@/lib/demoPaquete'
import { datosDeServicios } from '@/lib/serviciosPaquete'
import { partesDeHashServicios, partesDeHashTienda, serviciosDeHash, tiendaDeHash } from '@/lib/previaDemo'
import { acentoLegible } from '@/servicios-muestra/tema'
import { contraste } from '@/lib/brand'

const hash = (o: unknown, extra = '') => '#p=' + gzipSync(Buffer.from(JSON.stringify(o))).toString('base64url') + extra
const tienda = { v: 3, tipo: 'tienda', nombre: 'Ax Joyas', color: '#8a5a2b', logo: 'data:image/png;base64,iVBORw0KGgo=', historia: '', ficha: { vende: '', direccion: '', horario: '' }, nivel: 'A', tipoProducto: 'joyeria', colecciones: [{ id: 'aretes', nombre: 'Aretes' }], productos: [{ id: 'p1', coleccion: 'aretes', nombre: 'Aretes luna', descripcion: '', precio: 320, foto: '', ejemplo: true, fuente: '' }] }
const serv = { v: 4, tipo: 'servicios', nombre: 'Contadores Ríos', color: '#2E6B4F', logo: '', giro: 'contable', ciudad: '', historia: '', servicios: [{ nombre: 'Contabilidad mensual', texto: '' }], ficha: { direccion: '', horario: '' }, fotos: {} }

describe('vista previa de tienda y de servicios (hash)', () => {
  it('la tienda lee el paquete y el fondo forzado de &e=; un fondo desconocido se ignora', async () => {
    expect((await tiendaDeHash(hash(tienda, '&e=negro')))?.fondo).toBe('negro')
    expect((await tiendaDeHash(hash({ ...tienda, fondo: 'blanco' }, '&e=negro')))?.fondo).toBe('negro')
    expect((await tiendaDeHash(hash({ ...tienda, fondo: 'blanco' }, '&e=rojo')))?.fondo).toBe('blanco')
    expect(await tiendaDeHash(hash({ ...tienda, color: 'rojo' }))).toBeNull()
  })
  it('servicios lee el paquete y el tema de &e=; carbón quita el tema; un tema desconocido se ignora', async () => {
    expect((await serviciosDeHash(hash(serv, '&e=marfil')))?.tema).toBe('marfil')
    expect((await serviciosDeHash(hash({ ...serv, tema: 'marfil' }, '&e=carbon')))?.tema).toBeUndefined()
    expect((await serviciosDeHash(hash({ ...serv, tema: 'medianoche' }, '&e=x')))?.tema).toBe('medianoche')
    expect(await serviciosDeHash(hash({ ...serv, servicios: [] }))).toBeNull()
  })
  it('rechaza hashes inválidos y lee el sugerido', async () => {
    for (const h of ['', '#p=', '#p=@@@', '#x=1']) { expect(await tiendaDeHash(h)).toBeNull(); expect(await serviciosDeHash(h)).toBeNull() }
    expect(partesDeHashTienda('#p=abc&s=blanco')?.s).toBe('blanco'); expect(partesDeHashServicios('#p=abc&s=marfil')?.s).toBe('marfil')
    expect(partesDeHashServicios('#p=abc&s=blanco')?.s).toBeNull()
  })
})

describe('tema de la página de servicios', () => {
  it('solo acepta temas conocidos y carbón es el predeterminado (no viaja)', () => {
    expect(sanearServicios({ ...serv, tema: 'marfil' })?.tema).toBe('marfil')
    expect(sanearServicios({ ...serv, tema: 'carbon' })?.tema).toBeUndefined()
    expect(sanearServicios({ ...serv, tema: 'neon' })?.tema).toBeUndefined()
  })
  it('el tema llega a los datos de la página', () => {
    expect(datosDeServicios(sanearServicios({ ...serv, tema: 'medianoche' })!).tema).toBe('medianoche')
    expect(datosDeServicios(sanearServicios(serv)!).tema).toBeUndefined()
  })
  it('con tema marfil la página usa el logo para fondo claro; en los oscuros, el original', () => {
    const png = 'data:image/png;base64,iVBORw0KGgo='
    const claro = 'data:image/png;base64,AAAA'
    expect(datosDeServicios(sanearServicios({ ...serv, logo: png, logoClaro: claro, tema: 'marfil' })!).logo).toBe(claro)
    expect(datosDeServicios(sanearServicios({ ...serv, logo: png, logoClaro: claro, tema: 'medianoche' })!).logo).toBe(png)
    expect(datosDeServicios(sanearServicios({ ...serv, logo: png, tema: 'marfil' })!).logo).toBe(png)
  })
  it('el color de la marca se lee en cada tema (contraste mínimo 4.5)', () => {
    for (const c of ['#2E6B4F', '#f2c94c', '#111111', '#8a5a2b']) {
      expect(contraste(acentoLegible(c, 'carbon'), '#0d0e0f')).toBeGreaterThanOrEqual(4.5)
      expect(contraste(acentoLegible(c, 'medianoche'), '#0a1220')).toBeGreaterThanOrEqual(4.5)
      expect(contraste(acentoLegible(c, 'marfil'), '#f6f2ea')).toBeGreaterThanOrEqual(4.5)
    }
  })
})

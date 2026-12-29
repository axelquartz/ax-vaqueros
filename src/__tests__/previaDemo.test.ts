// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { gzipSync } from 'node:zlib'
import { paqueteDeHash } from '@/lib/previaDemo'

const png = 'data:image/png;base64,iVBORw0KGgo='
const base = { v: 1, nombre: 'Los Jates', giro: 'brasa', color: '#26C4B5', logo: png, historia: '', ficha: {}, fotos: [], estilo: 'mesa' }
const hash = (o: unknown) => '#p=' + gzipSync(Buffer.from(JSON.stringify(o))).toString('base64url')

describe('vista previa sin publicar (hash)', () => {
  it('lee un paquete válido comprimido en el fragmento y lo valida como uno publicado', async () => {
    const p = await paqueteDeHash(hash(base))
    expect(p?.nombre).toBe('Los Jates'); expect(p?.estilo).toBe('mesa'); expect(p?.previa).toBeUndefined() // "previa" lo pone la página, nunca viene del paquete
  })
  it('descarta lo que no pasa la validación (color, logo SVG, estilo desconocido)', async () => {
    expect(await paqueteDeHash(hash({ ...base, color: 'rojo' }))).toBeNull()
    expect(await paqueteDeHash(hash({ ...base, logo: 'data:image/svg+xml;base64,AAAA' }))).toBeNull()
    expect((await paqueteDeHash(hash({ ...base, estilo: 'x', previa: true })))?.estilo).toBeUndefined()
    expect((await paqueteDeHash(hash({ ...base, previa: true })))?.previa).toBeUndefined()
  })
  it('rechaza hashes vacíos, con basura o que no son gzip', async () => {
    for (const h of ['', '#', '#p=', '#p=@@@', '#p=' + Buffer.from('hola').toString('base64url'), '#x=abc']) expect(await paqueteDeHash(h)).toBeNull()
  })
  it('un paquete que descomprime a algo enorme se rechaza', async () => {
    expect(await paqueteDeHash('#p=' + gzipSync(Buffer.alloc(7_000_000, 'a')).toString('base64url'))).toBeNull()
  })
})

describe('logo según el estilo', () => {
  it('el logo para fondo claro solo en los estilos claros; en el oscuro va el original', async () => {
    const { logoDelPaquete } = await import('@/lib/demoPaquete')
    const p = { logo: 'ORIGINAL', logoClaro: 'OSCURA' }
    for (const e of ['cremoso', 'cafe', 'mesa'] as const) expect(logoDelPaquete({ ...p, estilo: e })).toBe('OSCURA')
    expect(logoDelPaquete({ ...p, estilo: 'oscuro' })).toBe('ORIGINAL')
    expect(logoDelPaquete({ ...p })).toBe('ORIGINAL'); expect(logoDelPaquete({ logo: 'X', estilo: 'mesa' })).toBe('X')
  })
})

describe('partes del hash de la vista previa', () => {
  it('lee el paquete, el estilo forzado y el sugerido, y descarta lo inválido', async () => {
    const { partesDeHash } = await import('@/lib/previaDemo')
    expect(partesDeHash('#p=abc_-123&e=oscuro&s=cafe')).toEqual({ p: 'abc_-123', e: 'oscuro', s: 'cafe' })
    expect(partesDeHash('#p=abc')).toEqual({ p: 'abc', e: null, s: null })
    expect(partesDeHash('#p=abc&e=<script>')?.e).toBeNull()
    expect(partesDeHash('#p=ab c')).toBeNull()
    expect(partesDeHash('')).toBeNull()
  })
})

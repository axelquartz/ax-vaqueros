import { NextRequest } from 'next/server'
import { render, screen } from '@testing-library/react'
import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  claveValida, leerPaquete, logoComoImagen, logoValido, registrarApertura, sanearPaquete, vaciarMemoriaDePaquetes, type PaqueteDemo,
} from '@/lib/demoPaquete'
import { DemoProvider, useNegocio } from '@/lib/demoCliente'
import { Logo } from '@/components/brand/Logo'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

const PNG = 'data:image/png;base64,' + Buffer.alloc(900, 7).toString('base64')
const CLAVE = 'abcdefghij0123456789'

const bueno = (o: Record<string, unknown> = {}) => ({
  v: 1, nombre: 'Tacos El Faro', color: '#c81e1e', logo: PNG, historia: 'Tacos al pastor en Guadalajara.',
  ficha: { vende: 'Tacos', direccion: 'Av. Chapultepec 100', horario: 'Lun a Dom 13:00 a 22:00' },
  fotos: [{ url: 'https://tacoselfaro.mx/a.jpg', descripcion: 'Tacos' }], ...o,
})

describe('paquete del demo: validación', () => {
  it('claves: solo largas, en minúsculas y números', () => {
    expect(claveValida(CLAVE)).toBe(true)
    for (const mala of ['', 'corta', 'ABCDEFGHIJ0123456789', 'abc-def-ghi-jkl-mno', '../../etc/passwd', "a'b" + 'c'.repeat(14), 'a'.repeat(41), 123, null, undefined]) expect(claveValida(mala as never)).toBe(false)
  })

  it('logo: PNG/JPEG/WebP en data URL y de tamaño razonable; SVG y otras cosas no', () => {
    expect(logoValido(PNG)).toBe(true)
    expect(logoValido(PNG.replace('png', 'jpeg'))).toBe(true)
    expect(logoValido('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=')).toBe(false)
    expect(logoValido('https://x.com/logo.png')).toBe(false)
    expect(logoValido('data:text/html;base64,PGI+')).toBe(false)
    expect(logoValido('data:image/png;base64,' + Buffer.alloc(400_100, 1).toString('base64'))).toBe(false)
  })

  it('acepta un paquete bueno y normaliza el color', () => {
    const p = sanearPaquete(bueno())!
    expect(p.nombre).toBe('Tacos El Faro'); expect(p.color).toBe('#C81E1E'); expect(p.fotos).toHaveLength(1); expect(p.ficha.horario).toContain('13:00')
  })

  it('rechaza lo que no sirve: versión, color, logo, nombre vacío o basura', () => {
    for (const malo of [bueno({ v: 2 }), bueno({ color: 'rojo' }), bueno({ color: 'red;}</style><script>' }), bueno({ logo: 'data:image/svg+xml;base64,PHN2Zz4=' }), bueno({ nombre: '   ' }), null, 'texto', 42, [], {}])
      expect(sanearPaquete(malo)).toBeNull()
  })

  it('recorta textos, deja solo fotos https y máximo 6; no interpreta HTML (se muestra como texto)', () => {
    const fotos = [
      { url: 'http://inseguro.mx/a.jpg', descripcion: 'x' }, { url: 'javascript:alert(1)', descripcion: 'x' }, { url: 'https://ok.mx/"onerror=1', descripcion: 'x' },
      ...Array.from({ length: 10 }, (_, i) => ({ url: `https://ok.mx/${i}.jpg`, descripcion: 'y'.repeat(500) })),
    ]
    const p = sanearPaquete(bueno({ fotos, historia: '<b>hola</b>'.repeat(200), nombre: 'N'.repeat(300) }))!
    expect(p.fotos).toHaveLength(6); expect(p.fotos.every(f => f.url.startsWith('https://ok.mx/') && f.descripcion.length <= 160)).toBe(true)
    expect(p.historia.length).toBeLessThanOrEqual(700); expect(p.nombre.length).toBe(80)
  })

  it('logoComoImagen devuelve los bytes y el tipo', () => {
    const l = logoComoImagen(sanearPaquete(bueno())!)!
    expect(l.tipo).toBe('image/png'); expect(l.bytes.length).toBe(900)
  })
})

describe('leer un demo publicado', () => {
  const fetchMock = vi.fn()
  beforeEach(() => {
    vaciarMemoriaDePaquetes() // la copia en memoria de una prueba no debe pasar a la siguiente
    vi.stubGlobal('fetch', fetchMock); fetchMock.mockReset()
    vi.stubEnv('DEMOS_SUPABASE_URL', 'https://demos.test'); vi.stubEnv('DEMOS_SUPABASE_SECRET_KEY', 'llave-de-prueba')
  })
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })
  const resp = (data: unknown, ok = true) => ({ ok, json: async () => data })

  it('lee el demo vigente con la llave secreta y filtra por clave, activo y vencimiento', async () => {
    fetchMock.mockResolvedValue(resp([{ paquete: bueno(), abierto_veces: 3 }]))
    const r = await leerPaquete(CLAVE, new Date('2026-12-21T12:00:00Z'))
    expect(r).toMatchObject({ estado: 'ok', abiertoVeces: 3 })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toContain('/rest/v1/demos_publicados?'); expect(url).toContain(`clave=eq.${CLAVE}`); expect(url).toContain('activo=eq.true'); expect(url).toContain('expira=gt.2026-12-21T12%3A00%3A00.000Z')
    expect(init.headers.apikey).toBe('llave-de-prueba'); expect(init.headers.Authorization).toBe('Bearer llave-de-prueba'); expect(init.cache).toBe('no-store')
  })

  it('sin filas (no existe, retirado o vencido) = no_existe; paquete dañado = no_existe', async () => {
    fetchMock.mockResolvedValue(resp([])); expect(await leerPaquete(CLAVE)).toEqual({ estado: 'no_existe' })
    fetchMock.mockResolvedValue(resp([{ paquete: { v: 1, nombre: 'X' } }])); expect(await leerPaquete(CLAVE)).toEqual({ estado: 'no_existe' })
  })

  it('error de red, respuesta no ok o sin configurar = error (no se confunde con "no existe")', async () => {
    fetchMock.mockRejectedValue(new Error('red')); expect(await leerPaquete(CLAVE)).toEqual({ estado: 'error' })
    fetchMock.mockResolvedValue(resp({ message: 'permission denied' }, false)); expect(await leerPaquete(CLAVE)).toEqual({ estado: 'error' })
    vi.stubEnv('DEMOS_SUPABASE_SECRET_KEY', ''); expect(await leerPaquete(CLAVE)).toEqual({ estado: 'error' })
  })

  it('una clave inválida ni siquiera consulta la base', async () => {
    expect(await leerPaquete('../../x')).toEqual({ estado: 'no_existe' }); expect(fetchMock).not.toHaveBeenCalled()
  })

  it('cuenta la apertura con un PATCH y no truena si falla', async () => {
    fetchMock.mockResolvedValue(resp(null))
    await registrarApertura(CLAVE, 4, new Date('2026-12-21T12:00:00Z'))
    const [url, init] = fetchMock.mock.calls[0]
    expect(init.method).toBe('PATCH'); expect(url).toContain(`clave=eq.${CLAVE}`); expect(JSON.parse(init.body)).toEqual({ abierto_veces: 5, abierto_ultimo: '2026-12-21T12:00:00.000Z' })
    fetchMock.mockRejectedValue(new Error('red')); await expect(registrarApertura(CLAVE, 1)).resolves.toBeUndefined()
    fetchMock.mockClear(); await registrarApertura('mala', 1); expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('ruta /d/<clave> (solo en el sitio de demos)', () => {
  const fetchMock = vi.fn()
  beforeEach(() => { vi.resetModules(); vi.stubGlobal('fetch', fetchMock); fetchMock.mockReset(); vi.stubEnv('DEMOS_SUPABASE_URL', 'https://demos.test'); vi.stubEnv('DEMOS_SUPABASE_SECRET_KEY', 'k') })
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })
  const abrir = async (clave: string, demo = true) => {
    vi.stubEnv('NEXT_PUBLIC_DEMO_MODE', demo ? '1' : '0')
    const { GET } = await import('@/app/d/[clave]/route')
    return GET(new NextRequest(`http://localhost/d/${clave}`), { params: Promise.resolve({ clave }) })
  }

  it('demo vigente: guarda la clave en una cookie de la visita, cuenta la apertura y manda al inicio', async () => {
    fetchMock.mockImplementation(async (_u: string, init?: { method?: string }) => ({ ok: true, json: async () => (init?.method === 'PATCH' ? null : [{ paquete: bueno(), abierto_veces: 0 }]) }))
    const res = await abrir(CLAVE)
    expect(res.status).toBe(307); expect(res.headers.get('location')).toBe('/') // relativa: conserva el sitio en el que está el visitante
    const cookie = res.headers.get('set-cookie')!
    expect(cookie).toContain(`ax_demo=${CLAVE}`); expect(cookie.toLowerCase()).toContain('httponly'); expect(cookie.toLowerCase()).toContain('samesite=lax')
    expect(fetchMock.mock.calls.some(c => c[1]?.method === 'PATCH')).toBe(true)
  })

  it('clave inválida, inexistente o vencida: 404 sin cookie; con la base caída: 503', async () => {
    let r = await abrir('mala'); expect(r.status).toBe(404); expect(r.headers.get('set-cookie')).toBeNull()
    fetchMock.mockResolvedValue({ ok: true, json: async () => [] }); r = await abrir(CLAVE); expect(r.status).toBe(404); expect(r.headers.get('set-cookie')).toBeNull()
    expect(await r.text()).toContain('no está disponible')
    fetchMock.mockRejectedValue(new Error('red')); r = await abrir(CLAVE); expect(r.status).toBe(503)
  })

  it('en el sitio real (sin modo demo) la ruta no existe', async () => {
    const r = await abrir(CLAVE, false); expect(r.status).toBe(404); expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('marca del demo en el cliente', () => {
  const paquete = sanearPaquete(bueno({ fotos: [], ficha: { vende: '', direccion: '', horario: '' }, historia: '' })) as PaqueteDemo
  it('sin demo abierto todo queda como siempre (Vaquero\'s)', () => {
    const { result } = renderHook(() => useNegocio())
    expect(result.current.demo).toBe(false); expect(result.current.name).toBe('Vaquero Wings'); expect(result.current.whatsapp).not.toBe('')
    render(<Logo />); expect(screen.getByRole('img').getAttribute('src')).toContain('/images/brand/logo-long.png')
  })

  it('con un demo: nombre y datos del prospecto; se quitan los de Vaquero\'s y lo que no se encontró queda vacío', () => {
    const { result } = renderHook(() => useNegocio(), { wrapper: ({ children }) => <DemoProvider paquete={paquete}>{children}</DemoProvider> })
    const n = result.current
    expect(n.demo).toBe(true); expect(n.name).toBe('Tacos El Faro')
    for (const campo of ['phone', 'privacyPhone', 'whatsapp', 'googleReviewUrl', 'address', 'description', 'tagline', 'horarioTexto'] as const) expect(n[campo]).toBe('')
    expect(n.social).toEqual({}); expect(n.gallery).toEqual([]); expect(JSON.stringify(n)).not.toMatch(/Santa Margarita|Vaquero|Robles|vaquero_wings/i)
    render(<DemoProvider paquete={paquete}><Logo /></DemoProvider>)
    const img = screen.getAllByRole('img').find(i => i.getAttribute('src') === '/api/demo/logo')!
    expect(img.getAttribute('alt')).toBe('Tacos El Faro')
  })
})

describe('logo para fondo claro', () => {
  const png = 'data:image/png;base64,iVBORw0KGgo='
  const base = { v: 1, nombre: 'X', giro: 'dulce', color: '#F29CB7', logo: png, historia: '', ficha: {}, fotos: [] }
  it('se acepta válido y se usa solo con estilo claro', async () => {
    const { sanearPaquete, logoComoImagen } = await import('@/lib/demoPaquete')
    const claro = 'data:image/png;base64,AAAA'
    const sin = sanearPaquete({ ...base, logoClaro: claro })!
    expect(logoComoImagen(sin)!.bytes.length).toBe(Buffer.from('iVBORw0KGgo=', 'base64').length)
    const con = sanearPaquete({ ...base, logoClaro: claro, estilo: 'mesa' })!
    expect(con.estilo).toBe('mesa')
    expect(logoComoImagen(con)!.bytes.length).toBe(3)
    expect(sanearPaquete({ ...base, logoClaro: 'data:image/svg+xml;base64,AAAA', estilo: 'xx' })!.logoClaro).toBeUndefined()
  })
})

describe('notas internas nunca llegan al demo', () => {
  const png = 'data:image/png;base64,iVBORw0KGgo='
  it('el paquete saneado no trae notas de fuente en horario, dirección, qué vende ni historia', async () => {
    const { sanearPaquete } = await import('@/lib/demoPaquete')
    const p = sanearPaquete({ v: 1, nombre: 'La Hermana María', giro: 'dulce', color: '#8B5A2B', logo: png, fotos: [],
      historia: 'Una fonda de barrio. Su ficha de Wanderlog dice otra cosa.',
      ficha: { vende: 'Comida casera (según su sitio)', direccion: 'Av. Vallarta 100 (verificar en Google Maps)', horario: 'Lunes a domingo 13:00 a 22:00 (según su sitio; la ficha de Wanderlog muestra otro horario, conviene verificarlo)' } })!
    expect(p.ficha.horario).toBe('Lunes a domingo 13:00 a 22:00'); expect(p.ficha.vende).toBe('Comida casera'); expect(p.ficha.direccion).toBe('Av. Vallarta 100')
    expect(p.historia).toBe('Una fonda de barrio.')
    expect(JSON.stringify(p)).not.toMatch(/wanderlog|según|ficha de|verificar/i)
  })
})


describe('copia en memoria del paquete (menos lecturas a Supabase)', () => {
  const fetchMock = vi.fn()
  const logo = 'data:image/png;base64,iVBORw0KGgo='
  const fila = (nombre = 'Casa Prueba') => ({ ok: true, json: async () => [{ paquete: { v: 1, giro: 'base', nombre, color: '#aa3300', logo, historia: '', ficha: {}, fotos: [] }, abierto_veces: 3 }] })
  const clave = 'abcdefghijkl1234'
  beforeEach(() => {
    vaciarMemoriaDePaquetes(); vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-29T12:00:00Z'))
    vi.stubGlobal('fetch', fetchMock); fetchMock.mockReset()
    vi.stubEnv('DEMOS_SUPABASE_URL', 'https://demos.test'); vi.stubEnv('DEMOS_SUPABASE_SECRET_KEY', 'llave-de-prueba')
  })
  afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.unstubAllGlobals() })

  it('varias páginas de la misma visita hacen una sola lectura', async () => {
    fetchMock.mockResolvedValue(fila())
    for (let i = 0; i < 5; i++) expect((await leerPaquete(clave)).estado).toBe('ok')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
  it('la copia dura 5 minutos y luego vuelve a leer', async () => {
    fetchMock.mockResolvedValueOnce(fila('Uno')).mockResolvedValueOnce(fila('Dos'))
    await leerPaquete(clave)
    vi.setSystemTime(new Date('2026-12-29T12:04:59Z')); expect((await leerPaquete(clave) as { paquete: { nombre: string } }).paquete.nombre).toBe('Uno')
    vi.setSystemTime(new Date('2026-12-29T12:05:01Z')); expect((await leerPaquete(clave) as { paquete: { nombre: string } }).paquete.nombre).toBe('Dos')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
  it('la lectura "fresca" (la de entrada por /d/<clave>) ignora la copia y la renueva', async () => {
    fetchMock.mockResolvedValueOnce(fila('Uno')).mockResolvedValueOnce(fila('Dos'))
    await leerPaquete(clave)
    expect(((await leerPaquete(clave, undefined, { fresco: true })) as { paquete: { nombre: string } }).paquete.nombre).toBe('Dos')
    expect(((await leerPaquete(clave)) as { paquete: { nombre: string } }).paquete.nombre).toBe('Dos')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
  it('un error nunca se guarda: la siguiente lectura vuelve a intentar', async () => {
    fetchMock.mockRejectedValueOnce(new Error('red')).mockResolvedValueOnce(fila())
    expect((await leerPaquete(clave)).estado).toBe('error'); expect((await leerPaquete(clave)).estado).toBe('ok')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
  it('"no existe" se guarda solo 1 minuto', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => [] })
    await leerPaquete(clave); await leerPaquete(clave); expect(fetchMock).toHaveBeenCalledTimes(1)
    vi.setSystemTime(new Date('2026-12-29T12:01:01Z')); await leerPaquete(clave); expect(fetchMock).toHaveBeenCalledTimes(2)
  })
  it('con una hora fija (pruebas) no se usa la copia', async () => {
    fetchMock.mockResolvedValue(fila())
    await leerPaquete(clave, new Date('2026-12-29T12:00:00Z')); await leerPaquete(clave, new Date('2026-12-29T12:00:00Z'))
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})

describe('logos en Storage', () => {
  const ok = 'https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/demo-fotos/9f1c2d3e-aaaa-bbbb/logo-0123456789abcdef.png'
  const base = { v: 1, giro: 'base', nombre: 'Casa Prueba', color: '#aa3300', historia: '', ficha: {}, fotos: [] }
  it('acepta solo direcciones del bucket demo-fotos con el nombre que pone AxOps', () => {
    expect(logoValido(ok)).toBe(true)
    expect(logoValido(ok.replace('.png', '.webp'))).toBe(true)
    for (const mala of [ok.replace('https://', 'http://'), ok.replace('demo-fotos', 'otro-bucket'), ok.replace('.supabase.co', '.malo.com'), ok.replace('logo-0123456789abcdef', 'foto'), ok + '?x=1', ok.replace('.png', '.svg'), 'https://evil.test/a.png', 'javascript:alert(1)'])
      expect(logoValido(mala), mala).toBe(false)
  })
  it('un paquete con el logo por dirección se valida y conserva su dirección', () => {
    expect(sanearPaquete({ ...base, logo: ok })?.logo).toBe(ok)
    expect(sanearPaquete({ ...base, logo: ok, logoClaro: ok.replace('.png', '.jpg') })?.logoClaro).toContain('.jpg')
    expect(sanearPaquete({ ...base, logo: 'https://evil.test/a.png' })).toBeNull()
  })
  it('el logo por dirección no se decodifica como imagen (se manda a su dirección)', () => {
    const p = sanearPaquete({ ...base, logo: ok })!
    expect(logoComoImagen(p)).toBeNull()
  })
})

describe('logo del demo en pantalla', () => {
  const url = 'https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/demo-fotos/9f1c2d3e-aaaa-bbbb/logo-0123456789abcdef.png'
  const paquete = (logo: string) => sanearPaquete({ v: 1, giro: 'base', nombre: 'Casa Prueba', color: '#aa3300', logo, historia: '', ficha: {}, fotos: [] }) as PaqueteDemo
  it('un logo ya subido a Storage se pide directo a su dirección', () => {
    const { container } = render(<DemoProvider paquete={paquete(url)}><Logo /></DemoProvider>)
    expect(container.querySelector('img')?.getAttribute('src')).toBe(url)
  })
  it('un logo incrustado se sigue pidiendo a /api/demo/logo', () => {
    const { container } = render(<DemoProvider paquete={paquete('data:image/png;base64,iVBORw0KGgo=')}><Logo /></DemoProvider>)
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/api/demo/logo')
  })
})

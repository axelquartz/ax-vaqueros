import { NextRequest } from 'next/server'
import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { leerPaquete, rutaDeGiro, sanearPaquete, vaciarMemoriaDePaquetes } from '@/lib/demoPaquete'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

const PNG = 'data:image/png;base64,' + Buffer.alloc(900, 7).toString('base64')
const CLAVE = 'abcdefghij0123456789'
const bueno = (o: Record<string, unknown> = {}) => ({
  v: 1, nombre: 'Tacos El Faro', color: '#c81e1e', logo: PNG, historia: 'Tacos al pastor.',
  ficha: { vende: 'Tacos', direccion: 'Av. Chapultepec 100', horario: 'Lun a Dom' }, fotos: [], ...o,
})
const resp = (data: unknown, ok = true, status = ok ? 200 : 500) => ({ ok, status, json: async () => data })

describe('giro del demo de un prospecto', () => {
  it('el paquete trae su giro; sin giro o con uno desconocido abre en el de alitas (compatible con demos ya publicados)', () => {
    expect(sanearPaquete(bueno({ giro: 'dulce' }))!.giro).toBe('dulce')
    expect(sanearPaquete(bueno())!.giro).toBe('vaquero')
    expect(sanearPaquete(bueno({ giro: '../x' }))!.giro).toBe('vaquero')
    expect(sanearPaquete(bueno({ giro: 5 }))!.giro).toBe('vaquero')
  })
  it('cada giro tiene su ruta; la de alitas es la raíz', () => {
    expect(rutaDeGiro('vaquero')).toBe('/'); expect(rutaDeGiro('brasa')).toBe('/g/brasa')
    expect(rutaDeGiro('grano')).toBe('/g/grano'); expect(rutaDeGiro('dulce')).toBe('/g/dulce')
  })
})

describe('despliegues de giro sin la llave secreta', () => {
  const fetchMock = vi.fn()
  beforeEach(() => { vaciarMemoriaDePaquetes(); vi.stubGlobal('fetch', fetchMock); fetchMock.mockReset(); vi.stubEnv('DEMOS_SUPABASE_URL', ''); vi.stubEnv('DEMOS_SUPABASE_SECRET_KEY', '') })
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

  it('piden el paquete a la raíz de producción y lo validan', async () => {
    fetchMock.mockResolvedValue(resp({ paquete: bueno({ giro: 'brasa' }) }))
    const r = await leerPaquete(CLAVE)
    expect(r).toMatchObject({ estado: 'ok' }); expect(r.estado === 'ok' && r.paquete.giro).toBe('brasa')
    expect(fetchMock.mock.calls[0][0]).toBe(`https://ax-demos-axrobles.netlify.app/api/demo/paquete/${CLAVE}`)
    expect(fetchMock.mock.calls[0][1].cache).toBe('no-store')
    // no manda llaves ni cabeceras de autorización
    expect(fetchMock.mock.calls[0][1].headers).toBeUndefined()
  })
  it('el origen se puede cambiar con DEMOS_ORIGEN; solo https', async () => {
    vi.stubEnv('DEMOS_ORIGEN', 'https://demos.otro.test/'); fetchMock.mockResolvedValue(resp({ paquete: bueno() }))
    await leerPaquete(CLAVE); expect(fetchMock.mock.calls[0][0]).toBe(`https://demos.otro.test/api/demo/paquete/${CLAVE}`)
    fetchMock.mockClear(); vaciarMemoriaDePaquetes(); vi.stubEnv('DEMOS_ORIGEN', 'http://inseguro.test'); expect(await leerPaquete(CLAVE)).toEqual({ estado: 'error' }); expect(fetchMock).not.toHaveBeenCalled()
  })
  it('404 = no existe; fallo o respuesta dañada = error / no existe, nunca se rompe', async () => {
    // Cada caso parte sin copia en memoria (aquí se prueba la lectura, no la caché).
    fetchMock.mockResolvedValue(resp(null, false, 404)); expect(await leerPaquete(CLAVE)).toEqual({ estado: 'no_existe' })
    vaciarMemoriaDePaquetes(); fetchMock.mockResolvedValue(resp(null, false, 503)); expect(await leerPaquete(CLAVE)).toEqual({ estado: 'error' })
    vaciarMemoriaDePaquetes(); fetchMock.mockRejectedValue(new Error('red')); expect(await leerPaquete(CLAVE)).toEqual({ estado: 'error' })
    vaciarMemoriaDePaquetes(); fetchMock.mockResolvedValue(resp({ paquete: { v: 1, nombre: 'X' } })); expect(await leerPaquete(CLAVE)).toEqual({ estado: 'no_existe' })
  })
  it('una clave inválida no pregunta nada', async () => {
    expect(await leerPaquete('../../x')).toEqual({ estado: 'error' }); expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('ruta /api/demo/paquete/<clave> (la raíz sirve el paquete a los giros)', () => {
  const fetchMock = vi.fn()
  beforeEach(() => { vi.resetModules(); vi.stubGlobal('fetch', fetchMock); fetchMock.mockReset(); vi.stubEnv('DEMOS_SUPABASE_URL', 'https://demos.test'); vi.stubEnv('DEMOS_SUPABASE_SECRET_KEY', 'k') })
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })
  const pedir = async (clave: string, demo = true) => {
    vi.resetModules(); vi.stubEnv('NEXT_PUBLIC_DEMO_MODE', demo ? '1' : '0')
    const { GET } = await import('@/app/api/demo/paquete/[clave]/route')
    return GET(new NextRequest(`http://localhost/api/demo/paquete/${clave}`), { params: Promise.resolve({ clave }) })
  }
  it('demo vigente: devuelve el paquete ya validado, con caché de 5 minutos en el CDN', async () => {
    fetchMock.mockResolvedValue(resp([{ paquete: bueno({ giro: 'grano' }), abierto_veces: 2 }]))
    const res = await pedir(CLAVE); expect(res.status).toBe(200); expect(res.headers.get('cache-control')).toBe('public, max-age=0, s-maxage=300, stale-while-revalidate=60')
    const j = await res.json(); expect(j.paquete.giro).toBe('grano'); expect(j.paquete.nombre).toBe('Tacos El Faro'); expect(j.abiertoVeces).toBeUndefined()
    expect(fetchMock.mock.calls.every((c) => !c[1]?.method || c[1].method === 'GET')).toBe(true) // no cuenta aperturas
  })
  it('clave inválida o inexistente: 404; base caída: 503; fuera del sitio de demos no existe', async () => {
    expect((await pedir('mala')).status).toBe(404)
    fetchMock.mockResolvedValue(resp([])); expect((await pedir(CLAVE)).status).toBe(404)
    fetchMock.mockRejectedValue(new Error('red')); expect((await pedir(CLAVE)).status).toBe(503)
    fetchMock.mockClear(); expect((await pedir(CLAVE, false)).status).toBe(404); expect(fetchMock).not.toHaveBeenCalled()
  })
  it('sin la llave secreta (despliegue de giro) no sirve nada: no se encadena a sí misma', async () => {
    vi.stubEnv('DEMOS_SUPABASE_SECRET_KEY', ''); expect((await pedir(CLAVE)).status).toBe(503); expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('ruta /d/<clave> abre en el giro del prospecto', () => {
  const fetchMock = vi.fn()
  beforeEach(() => { vi.resetModules(); vi.stubGlobal('fetch', fetchMock); fetchMock.mockReset(); vi.stubEnv('DEMOS_SUPABASE_URL', 'https://demos.test'); vi.stubEnv('DEMOS_SUPABASE_SECRET_KEY', 'k'); vi.stubEnv('NEXT_PUBLIC_DEMO_MODE', '1') })
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })
  const abrir = async (paquete: unknown) => {
    fetchMock.mockImplementation(async (_u: string, init?: { method?: string }) => resp(init?.method === 'PATCH' ? null : [{ paquete, abierto_veces: 0 }]))
    const { GET } = await import('@/app/d/[clave]/route')
    return GET(new NextRequest(`http://localhost/d/${CLAVE}`), { params: Promise.resolve({ clave: CLAVE }) })
  }
  it('redirige (relativo) a la ruta del giro y guarda la cookie', async () => {
    for (const [giro, ruta] of [['brasa', '/g/brasa'], ['grano', '/g/grano'], ['dulce', '/g/dulce'], ['vaquero', '/']] as const) {
      const res = await abrir(bueno({ giro })); expect(res.status).toBe(307); expect(res.headers.get('location')).toBe(ruta)
      expect(res.headers.get('set-cookie')).toContain(`ax_demo=${CLAVE}`)
    }
  })
  it('un demo publicado antes (sin giro) sigue abriendo en la raíz', async () => {
    expect((await abrir(bueno())).headers.get('location')).toBe('/')
  })
})

describe('cinta del demo', () => {
  beforeEach(() => { vi.resetModules(); vi.stubEnv('NEXT_PUBLIC_DEMO_MODE', '1') })
  afterEach(() => { vi.unstubAllEnvs() })
  it('el demo genérico lleva el selector de giro; el de un prospecto no', async () => {
    const { DemoBanner } = await import('@/components/layout/DemoBanner')
    const a = render(<DemoBanner />); expect(screen.getByLabelText('Giros del demo')).toBeTruthy(); expect(screen.getByLabelText('Recorridos del demo')).toBeTruthy(); a.unmount()
    render(<DemoBanner giros={false} />); expect(screen.queryByLabelText('Giros del demo')).toBeNull(); expect(screen.getByLabelText('Recorridos del demo')).toBeTruthy()
  })
})

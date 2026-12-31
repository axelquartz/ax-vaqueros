import { NextRequest } from 'next/server'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { claveValida, leerDemo, leerPaquete, sanearCualquiera, sanearTienda, vaciarMemoriaDePaquetes } from '@/lib/demoPaquete'
import { datosDeTienda, temaDeTienda } from '@/lib/tiendaPaquete'
import { contraste } from '@/lib/brand'
import { CarritoProvider, useCarritoMuestra } from '@/tienda-muestra/CarritoContext'
import { VARIANTES_PLACEHOLDER } from '@/lib/placeholders'
import { Foto } from '@/tienda-muestra/components/Foto'
import { FichaPieza } from '@/tienda-muestra/components/FichaPieza'
import { Galeria } from '@/tienda-muestra/components/Galeria'
import { PiezaCard } from '@/tienda-muestra/components/PiezaCard'
import { CarritoVista } from '@/tienda-muestra/components/Carrito'
import { Encabezado, Pie } from '@/tienda-muestra/components/Marco'
import { agregar, numeroDePedido, resumir } from '@/tienda-muestra/lib/carrito'
import { piezaPorId, rutaFoto } from '@/tienda-muestra/lib/catalogo'
import { FavoritosProvider } from '@/tienda-muestra/FavoritosContext'
import { TiendaProvider } from '@/tienda-muestra/TiendaContext'

vi.mock('next/navigation', () => ({ usePathname: () => '/t/abcdefghij0123456789', useRouter: () => ({ push: () => {}, replace: () => {} }), useSearchParams: () => new URLSearchParams() }))

const PNG = 'data:image/png;base64,' + Buffer.alloc(900, 7).toString('base64')
const CLAVE = 'abcdefghij0123456789'
const FOTO = 'https://abcdefgh.supabase.co/storage/v1/object/public/demo-fotos/9f1c2d3e-aaaa-bbbb-cccc-1234567890ab/collar-luna-1a2b3c4d.webp'

const tienda = (o: Record<string, unknown> = {}) => ({
  v: 3, tipo: 'tienda', nombre: 'Joyería Sol', color: '#8a5a2b', logo: PNG, historia: 'Joyas hechas a mano en Guadalajara.',
  ficha: { vende: 'Joyería', direccion: '', horario: '' }, nivel: 'B', tipoProducto: 'joyeria',
  colecciones: [{ id: 'collares', nombre: 'Collares' }, { id: 'aretes', nombre: 'Aretes' }],
  productos: [
    { id: 'collar-luna', coleccion: 'collares', nombre: 'Collar Luna', descripcion: 'Cadena fina', precio: 1299, ejemplo: false, foto: FOTO },
    { id: 'ej-aretes-gota', coleccion: 'aretes', nombre: 'Aretes de gota', descripcion: 'De ejemplo', precio: 390, ejemplo: true, foto: null },
  ],
  cta: { texto: 'Quiero una tienda así', url: 'https://wa.me/523312345678' }, vence: '2027-02-01T00:00:00.000Z', ...o,
})

describe('paquete de tienda (v: 3): validación', () => {
  it('un paquete bueno se acepta tal cual', () => {
    const p = sanearTienda(tienda())!
    expect(p.v).toBe(3); expect(p.nivel).toBe('B'); expect(p.productos).toHaveLength(2); expect(p.colecciones.map(c => c.id)).toEqual(['collares', 'aretes'])
    expect(p.productos[0]).toMatchObject({ precio: 1299, ejemplo: false, foto: FOTO }); expect(p.cta?.url).toBe('https://wa.me/523312345678')
  })
  it('formato, tipo, nivel, color y logo inválidos se rechazan', () => {
    for (const malo of [{ v: 2 }, { tipo: 'menu' }, { nivel: 'Z' }, { color: 'rojo' }, { logo: 'http://x/logo.png' }, { nombre: '' }, { productos: [] }]) expect(sanearTienda(tienda(malo)), JSON.stringify(malo)).toBeNull()
  })
  it('descarta productos inválidos: precio fuera de rango o con centavos, colección inexistente, id repetido o mal formado', () => {
    const base = tienda().productos
    const p = sanearTienda(tienda({ productos: [
      base[0], { ...base[1], id: 'a1', precio: 5 }, { ...base[1], id: 'a2', precio: 99.5 }, { ...base[1], id: 'a3', precio: 60000 },
      { ...base[1], id: 'a4', coleccion: 'fantasma' }, { ...base[0] }, { ...base[1], id: 'MAL ID' }, { ...base[1], id: 'ok-1', nombre: '' }, base[1],
    ] }))!
    expect(p.productos.map(x => x.id)).toEqual(['collar-luna', 'ej-aretes-gota'])
  })
  it('las fotos solo valen si están en el bucket de AxOps; cualquier otra dirección queda sin foto', () => {
    const p = sanearTienda(tienda({ productos: [
      { id: 'a', coleccion: 'collares', nombre: 'A', precio: 100, foto: 'https://evil.example/f.webp' }, { id: 'b', coleccion: 'collares', nombre: 'B', precio: 100, foto: 'javascript:alert(1)' },
      { id: 'c', coleccion: 'collares', nombre: 'C', precio: 100, foto: FOTO }, { id: 'd', coleccion: 'collares', nombre: 'D', precio: 100, foto: 'https://abcdefgh.supabase.co/storage/v1/object/public/otro-bucket/x/y.webp' },
    ] }))!
    expect(p.productos.map(x => x.foto)).toEqual([null, null, FOTO, null])
  })
  it('la portada con foto real solo vale si está en el bucket de AxOps', () => {
    expect(sanearTienda(tienda({ portada: FOTO }))!.portada).toBe(FOTO)
    expect(sanearTienda(tienda({ portada: 'https://evil.example/p.webp' }))!.portada).toBeUndefined()
    expect(sanearTienda(tienda({ portada: 'https://abcdefgh.supabase.co/storage/v1/object/public/otro-bucket/x/y.webp' }))!.portada).toBeUndefined()
    expect(sanearTienda(tienda({}))!.portada).toBeUndefined()
  })
  it('un producto sin la marca "ejemplo: false" se considera de ejemplo (nunca se hace pasar por real)', () => {
    const p = sanearTienda(tienda({ productos: [{ id: 'a', coleccion: 'collares', nombre: 'A', precio: 100 }] }))!
    expect(p.productos[0].ejemplo).toBe(true)
  })
  it('las colecciones sin productos se quitan, el botón solo acepta https y un tipo raro cae en "otros"', () => {
    const p = sanearTienda(tienda({ productos: [tienda().productos[0]], cta: { texto: 'Hola', url: 'http://x.mx' }, tipoProducto: 'raro' }))!
    expect(p.colecciones.map(c => c.id)).toEqual(['collares']); expect(p.cta).toBeUndefined(); expect(p.tipoProducto).toBe('otros')
  })
  it('un paquete de menú sigue entrando por su camino y la clave de una tienda no es un menú', () => {
    expect(sanearCualquiera(tienda())?.tipo).toBe('tienda')
    expect(sanearCualquiera({ v: 1, nombre: 'Tacos', color: '#c81e1e', logo: PNG, historia: '', ficha: {}, fotos: [] })?.tipo).toBe('menu')
    expect(sanearCualquiera({ v: 4 })).toBeNull()
  })
})

describe('lectura y ruta /d/<clave> con una tienda', () => {
  const fetchMock = vi.fn()
  beforeEach(() => { vi.resetModules(); vaciarMemoriaDePaquetes(); vi.stubGlobal('fetch', fetchMock); fetchMock.mockReset(); vi.stubEnv('DEMOS_SUPABASE_URL', 'https://demos.test'); vi.stubEnv('DEMOS_SUPABASE_SECRET_KEY', 'k') })
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })
  const respuesta = (paquete: unknown) => fetchMock.mockImplementation(async (_u: string, init?: { method?: string }) => ({ ok: true, json: async () => (init?.method === 'PATCH' ? null : [{ paquete, abierto_veces: 2 }]) }))

  it('leerDemo entiende la tienda; leerPaquete (solo menús) la trata como inexistente', async () => {
    respuesta(tienda())
    const l = await leerDemo(CLAVE, undefined, { fresco: true })
    expect(l.estado).toBe('ok'); if (l.estado === 'ok') { expect(l.dato.tipo).toBe('tienda'); expect(l.abiertoVeces).toBe(2) }
    expect((await leerPaquete(CLAVE)).estado).toBe('no_existe')
  })
  it('/d/<clave> de una tienda manda a /t/<clave>, cuenta la apertura y no pone cookie de menú', async () => {
    respuesta(tienda()); vi.stubEnv('NEXT_PUBLIC_DEMO_MODE', '1')
    const { GET } = await import('@/app/d/[clave]/route')
    const res = await GET(new NextRequest(`http://localhost/d/${CLAVE}`), { params: Promise.resolve({ clave: CLAVE }) })
    expect(res.status).toBe(307); expect(res.headers.get('location')).toBe(`/t/${CLAVE}`); expect(res.headers.get('set-cookie')).toBeNull()
    expect(fetchMock.mock.calls.some(c => c[1]?.method === 'PATCH')).toBe(true)
  })
  it('un menú publicado sigue abriéndose igual (cookie y ruta del giro)', async () => {
    respuesta({ v: 1, nombre: 'Tacos', color: '#c81e1e', logo: PNG, historia: '', ficha: {}, fotos: [] }); vi.stubEnv('NEXT_PUBLIC_DEMO_MODE', '1')
    const { GET } = await import('@/app/d/[clave]/route')
    const res = await GET(new NextRequest(`http://localhost/d/${CLAVE}`), { params: Promise.resolve({ clave: CLAVE }) })
    expect(res.status).toBe(307); expect(res.headers.get('set-cookie')).toContain(`ax_demo=${CLAVE}`); expect(claveValida(CLAVE)).toBe(true)
  })
})

describe('datos de la tienda de un prospecto', () => {
  const datos = datosDeTienda(CLAVE, sanearTienda(tienda())!)
  it('arma el catálogo: una variante, existencias de ejemplo, una foto y la marca con su aviso', () => {
    expect(datos.base).toBe(`/t/${CLAVE}`); expect(datos.prospecto).toBe(true)
    const p = piezaPorId('collar-luna', datos.catalogo)!
    expect(p.variantes).toEqual([{ id: 'unico', etiqueta: 'Único', precio: 1299, existencias: 8 }]); expect(p.vistas).toEqual(['producto']); expect(p.ejemplo).toBe(false)
    expect(rutaFoto(p, 'producto')).toBe(FOTO); expect(rutaFoto(piezaPorId('ej-aretes-gota', datos.catalogo)!, 'producto')).toBe('')
    expect(datos.marca.barra).toBe('Tienda de muestra hecha por Ax Robles para Joyería Sol. No vende productos reales.')
    expect(datos.marca.etiquetaFoto).toBeNull(); expect(datos.marca.lema).toBe('Joyería y accesorios'); expect(datos.marca.pieNota).toMatch(/marcados «Ejemplo» son ficticios/)
  })
  it('el nivel A dice que todo es de ejemplo', () => {
    const a = datosDeTienda(CLAVE, sanearTienda(tienda({ nivel: 'A' }))!)
    expect(a.marca.pieNota).toMatch(/Todos los productos y precios son de ejemplo/)
  })
  it('el tema siempre se lee: texto con contraste y colores raros o extremos incluidos', () => {
    for (const c of ['#8a5a2b', '#E8DFD0', '#000000', '#FFFFFF', '#8DB580', '#ff00ff', '#0a1f44', '#fff200']) {
      const t = temaDeTienda(c)
      expect(contraste(t.vars['--text'], t.vars['--bg-base']), `texto ${c}`).toBeGreaterThanOrEqual(7)
      expect(contraste(t.vars['--text-secondary'], t.vars['--bg-base']), `secundario ${c}`).toBeGreaterThanOrEqual(4.5)
      expect(t.fondo).toBe(t.vars['--bg-base'])
    }
  })
})

describe('carrito con el catálogo de un prospecto', () => {
  const datos = datosDeTienda(CLAVE, sanearTienda(tienda())!)
  it('respeta las existencias del catálogo recibido (no las de Ax Joyas) y suma sus precios', () => {
    let l = agregar([], 'collar-luna', 'unico', 3, datos.catalogo)
    expect(l[0].cantidad).toBe(3); l = agregar(l, 'collar-luna', 'unico', 20, datos.catalogo); expect(l[0].cantidad).toBe(8)
    expect(agregar([], 'aretes-gota', 'oro', 1, datos.catalogo)).toEqual([]) // una pieza de Ax Joyas no existe aquí
    const r = resumir(l, '', '', datos.catalogo); expect(r.subtotal).toBe(1299 * 8); expect(r.lineas[0].nombre).toBe('Collar Luna')
  })
  it('el número de pedido de ejemplo lleva el prefijo de la tienda', () => {
    expect(numeroDePedido([{ piezaId: 'a', varianteId: 'b', cantidad: 1, regalo: false }], 'MUESTRA')).toMatch(/^MUESTRA-\d{5}$/)
    expect(numeroDePedido([{ piezaId: 'a', varianteId: 'b', cantidad: 1, regalo: false }])).toMatch(/^AXJ-MUESTRA-\d{5}$/)
  })
})

describe('componentes de la tienda de un prospecto', () => {
  const datos = datosDeTienda(CLAVE, sanearTienda(tienda())!)
  const conTienda = (ui: React.ReactNode) => render(<TiendaProvider datos={datos}><CarritoProvider><FavoritosProvider>{ui}</FavoritosProvider></CarritoProvider></TiendaProvider>)
  const real = piezaPorId('collar-luna', datos.catalogo)!, ejemplo = piezaPorId('ej-aretes-gota', datos.catalogo)!

  it('Foto: sin foto es el recuadro "Aquí va la foto real de tu producto"; con foto propia no lleva etiqueta de muestra ni ruta base', () => {
    conTienda(<><Foto src="" alt="Aretes de gota" /><Foto src={FOTO} alt="Collar Luna" /></>)
    expect(screen.getByRole('img', { name: 'Aretes de gota. Aquí va la foto real de tu producto.' })).toBeInTheDocument()
    expect(screen.getByText('Aquí va la foto real de tu producto')).toBeInTheDocument(); expect(screen.getByText('En tu tienda usaremos tus fotos reales.')).toBeInTheDocument()
    const img = document.querySelector('img')!; expect(img.getAttribute('src')).toBe(FOTO); expect(img.getAttribute('alt')).toBe('Collar Luna')
    expect(screen.queryByText('Foto de muestra')).toBeNull()
  })
  it('Foto: en fichas chicas y en el carrito el recuadro lleva la versión corta, sin la segunda línea', () => {
    conTienda(<><Foto src="" alt="A" chica /><Foto src="" alt="B" corta /></>)
    expect(screen.getAllByText('Foto real de tu producto')).toHaveLength(2); expect(screen.queryByText('Aquí va la foto real de tu producto')).toBeNull(); expect(screen.queryByText('En tu tienda usaremos tus fotos reales.')).toBeNull()
  })
  it('Foto: con giro que admite foto de muestra y archivos disponibles, la usa con la etiqueta "Foto de muestra" (siempre la misma para el mismo producto)', () => {
    VARIANTES_PLACEHOLDER.joyeria = 3
    try {
      const d = datosDeTienda(CLAVE, sanearTienda(tienda({ placeholder: 'joyeria' }))!)
      const r = render(<TiendaProvider datos={d}><Foto src="" alt="Aretes de gota" /></TiendaProvider>)
      const src1 = document.querySelector('img')!.getAttribute('src'); expect(src1).toMatch(/^\/images\/placeholders\/joyeria-[123]\.webp$/); expect(screen.getByText('Foto de muestra')).toBeInTheDocument()
      r.unmount(); render(<TiendaProvider datos={d}><Foto src="" alt="Aretes de gota" /></TiendaProvider>); expect(document.querySelector('img')!.getAttribute('src')).toBe(src1)
      fireEvent.error(document.querySelector('img')!) // si el archivo no carga, vuelve al recuadro de foto real, sin etiqueta de muestra
      expect(screen.getByText('Aquí va la foto real de tu producto')).toBeInTheDocument(); expect(screen.queryByText('Foto de muestra')).toBeNull()
    } finally { delete VARIANTES_PLACEHOLDER.joyeria }
  })
  it('Foto: con giro admitido pero sin archivos todavía, o sin giro, muestra el recuadro de foto real (nunca una imagen rota)', () => {
    const d = datosDeTienda(CLAVE, sanearTienda(tienda({ placeholder: 'joyeria' }))!)
    render(<TiendaProvider datos={d}><Foto src="" alt="Aretes" /></TiendaProvider>); expect(document.querySelector('img')).toBeNull(); expect(screen.getByText('Aquí va la foto real de tu producto')).toBeInTheDocument()
  })
  it('Foto: una foto real del negocio nunca se sustituye por una de muestra', () => {
    VARIANTES_PLACEHOLDER.joyeria = 3
    try { const d = datosDeTienda(CLAVE, sanearTienda(tienda({ placeholder: 'joyeria' }))!); render(<TiendaProvider datos={d}><Foto src={FOTO} alt="Collar Luna" /></TiendaProvider>); expect(document.querySelector('img')!.getAttribute('src')).toBe(FOTO); expect(screen.queryByText('Foto de muestra')).toBeNull() }
    finally { delete VARIANTES_PLACEHOLDER.joyeria }
  })
  it('Ax Joyas (sin proveedor) sigue poniendo su etiqueta de foto de muestra', () => {
    render(<Foto src="/images/tienda-muestra/aretes-gota-producto.webp" alt="Aretes" />)
    expect(screen.getByText('Foto de muestra')).toBeInTheDocument()
  })
  it('PiezaCard: enlaza a la ruta de la tienda, marca el producto de ejemplo y no pide segunda foto', () => {
    conTienda(<><PiezaCard pieza={real} /><PiezaCard pieza={ejemplo} /></>)
    const enlaces = screen.getAllByRole('link').map(a => a.getAttribute('href'))
    expect(enlaces).toEqual([`/t/${CLAVE}/pieza/collar-luna`, `/t/${CLAVE}/pieza/ej-aretes-gota`])
    expect(screen.getAllByText('Ejemplo')).toHaveLength(1)
  })
  it('FichaPieza: aviso de ejemplo, sin selector de variante único ni ficha técnica, y rutas de la tienda', () => {
    conTienda(<FichaPieza pieza={ejemplo} />)
    expect(screen.getByRole('note')).toHaveTextContent('Producto de ejemplo: el nombre y el precio son ficticios.')
    expect(screen.queryByText('Materiales')).toBeNull(); expect(screen.queryByRole('group', { name: /Color|Material|Largo/ })).toBeNull()
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', `/t/${CLAVE}`)
    expect(screen.getByRole('link', { name: 'Aretes' })).toHaveAttribute('href', `/t/${CLAVE}/coleccion/aretes`)
  })
  it('FichaPieza de un producto real no dice que es de ejemplo', () => {
    conTienda(<FichaPieza pieza={real} />)
    expect(screen.queryByText(/Producto de ejemplo/)).toBeNull()
  })
  it('Galería de una sola foto: sin flechas, miniaturas ni contador', () => {
    conTienda(<Galeria pieza={real} />)
    expect(screen.queryByRole('button')).toBeNull(); expect(screen.queryByText(/\/ 3/)).toBeNull()
  })
  it('agregar al carrito funciona con el catálogo de la tienda', () => {
    const Cuenta = () => { const c = useCarritoMuestra(); return <p>piezas:{c.resumen.piezas} total:{c.resumen.total}</p> }
    conTienda(<><FichaPieza pieza={real} /><Cuenta /></>)
    fireEvent.click(screen.getAllByRole('button', { name: /Agregar al carrito/ })[0])
    expect(screen.getByText(/piezas:1 total:1299/)).toBeInTheDocument()
  })
  it('el pie lleva el logo y el nombre de la tienda, nunca el de Ax Joyas', () => {
    conTienda(<Pie />)
    expect(screen.queryByRole('img', { name: 'Ax Joyas' })).toBeNull()
    expect(screen.getByText('Joyería Sol')).toBeInTheDocument(); expect(document.querySelector('footer img')?.getAttribute('src')).toMatch(/^data:image\/png/)
    expect(screen.getByText(/marcados «Ejemplo» son ficticios/)).toBeInTheDocument()
  })
  it('el vocabulario: "productos" en la tienda de un prospecto y "piezas" en Ax Joyas', () => {
    conTienda(<CarritoVista />)
    expect(screen.getByRole('link', { name: 'Ver los productos' })).toHaveAttribute('href', `/t/${CLAVE}`)
    expect(screen.queryByText(/pieza/i)).toBeNull()
    render(<CarritoProvider><CarritoVista /></CarritoProvider>)
    expect(screen.getByRole('link', { name: 'Ver las piezas' })).toHaveAttribute('href', '/tienda-muestra')
  })
})

describe('marca del negocio en la tienda (letra, segundo color, giro de foto de muestra)', () => {
  it('sanearTienda acepta perfil y placeholder válidos y descarta lo inválido', () => {
    const ok = sanearTienda(tienda({ perfil: { tipografia: 'rustica', color2: '#aa3311' }, placeholder: 'velas' }))!
    expect(ok.perfil).toEqual({ tipografia: 'rustica', color2: '#AA3311' }); expect(ok.placeholder).toBe('velas')
    const mal = sanearTienda(tienda({ perfil: { tipografia: 'comic', color2: 'rojo' }, placeholder: 'electronica' }))!
    expect(mal.perfil).toBeUndefined(); expect(mal.placeholder).toBeUndefined()
    const sin = sanearTienda(tienda())!; expect(sin.perfil).toBeUndefined(); expect(sin.placeholder).toBeUndefined()
  })
  it('el tema usa la letra según el carácter de la marca; la moderna es la de siempre', () => {
    expect(temaDeTienda('#8a5a2b', { tipografia: 'formal' }).clase).toBe('axj-tipo-formal'); expect(temaDeTienda('#8a5a2b', { tipografia: 'condensada' }).clase).toBe('axj-tipo-condensada')
    expect(temaDeTienda('#8a5a2b', { tipografia: 'moderna' }).clase).toBe(''); expect(temaDeTienda('#8a5a2b').clase).toBe('')
    expect(temaDeTienda('#8a5a2b', { color2: '#112233' }).vars['--marca-2']).toBe('#112233'); expect(temaDeTienda('#8a5a2b').vars['--marca-2']).toBe('#8a5a2b')
  })
  it('logoTexto: si el logo ya es el nombre en texto, el encabezado no repite el nombre; con un logo real sí lo lleva', () => {
    const solo = datosDeTienda(CLAVE, sanearTienda(tienda({ logoTexto: true }))!); expect(solo.marca.logoSoloImagen).toBe(true)
    render(<TiendaProvider datos={solo}><CarritoProvider><FavoritosProvider><Encabezado /></FavoritosProvider></CarritoProvider></TiendaProvider>)
    expect(screen.queryByTitle('Joyería Sol')).toBeNull()
    const normal = datosDeTienda(CLAVE, sanearTienda(tienda())!); expect(normal.marca.logoSoloImagen).toBeUndefined()
    render(<TiendaProvider datos={normal}><CarritoProvider><FavoritosProvider><Encabezado /></FavoritosProvider></CarritoProvider></TiendaProvider>)
    expect(screen.getByTitle('Joyería Sol')).toBeInTheDocument()
  })
  it('el giro de foto de muestra viaja a los datos de la tienda', () => {
    expect(datosDeTienda(CLAVE, sanearTienda(tienda({ placeholder: 'bolsas' }))!).marca.placeholder).toBe('bolsas'); expect(datosDeTienda(CLAVE, sanearTienda(tienda())!).marca.placeholder).toBeUndefined()
  })
  it('fondo: beige por defecto, blanco o negro; lo inválido cae en beige', () => {
    expect(sanearTienda(tienda())!.fondo).toBe('beige'); expect(sanearTienda(tienda({ fondo: 'blanco' }))!.fondo).toBe('blanco')
    expect(sanearTienda(tienda({ fondo: 'negro' }))!.fondo).toBe('negro'); expect(sanearTienda(tienda({ fondo: 'verde' }))!.fondo).toBe('beige')
  })
  it('el tema tiene tres fondos con texto legible en cada uno (contraste de lectura) y el negro es modo oscuro', () => {
    for (const color of ['#8a5a2b', '#2b2b2b', '#e8dfd0', '#7a2e4d', '#ffffff']) {
      for (const f of ['beige', 'blanco', 'negro'] as const) {
        const t = temaDeTienda(color, undefined, f)
        expect(contraste(t.vars['--text'], t.fondo), `${color} ${f} texto`).toBeGreaterThanOrEqual(7)
        expect(contraste(t.vars['--text-secondary'], t.fondo), `${color} ${f} secundario`).toBeGreaterThanOrEqual(4.5)
        expect(t.oscuro).toBe(f === 'negro')
      }
    }
    expect(temaDeTienda('#8a5a2b').fondo).toBe('#F5EFE4'); expect(temaDeTienda('#8a5a2b', undefined, 'blanco').fondo).toBe('#FFFFFF'); expect(temaDeTienda('#8a5a2b', undefined, 'negro').fondo).toBe('#121110')
    expect(temaDeTienda('#8a5a2b', undefined, 'negro').clase).toContain('axj-fondo-negro'); expect(temaDeTienda('#8a5a2b').clase).not.toContain('axj-fondo-negro')
  })
  it('el logo: en negro va la versión para fondo oscuro (logo); en beige y blanco, la de tinta oscura (logoClaro)', () => {
    const OSC = 'data:image/png;base64,' + Buffer.alloc(900, 3).toString('base64')
    expect(datosDeTienda(CLAVE, sanearTienda(tienda({ logoClaro: OSC, fondo: 'beige' }))!).marca.logoUrl).toBe(OSC)
    expect(datosDeTienda(CLAVE, sanearTienda(tienda({ logoClaro: OSC, fondo: 'negro' }))!).marca.logoUrl).toBe(PNG)
  })
})

describe('portada genérica de la tienda', () => {
  const fetchMock = vi.fn()
  beforeEach(() => { vi.resetModules(); vaciarMemoriaDePaquetes(); vi.stubGlobal('fetch', fetchMock); fetchMock.mockReset(); vi.stubEnv('DEMOS_SUPABASE_URL', 'https://demos.test'); vi.stubEnv('DEMOS_SUPABASE_SECRET_KEY', 'k') })
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })
  const pagina = async (o: Record<string, unknown>) => {
    fetchMock.mockImplementation(async () => ({ ok: true, json: async () => [{ paquete: tienda(o), abierto_veces: 0 }] }))
    const { default: Inicio } = await import('@/app/t/[clave]/page')
    const { TiendaProvider: TP } = await import('@/tienda-muestra/TiendaContext'); const { CarritoProvider: CP } = await import('@/tienda-muestra/CarritoContext'); const { FavoritosProvider: FP } = await import('@/tienda-muestra/FavoritosContext')
    const { datosDeTienda: dt } = await import('@/lib/tiendaPaquete'); const { sanearTienda: st } = await import('@/lib/demoPaquete')
    const datos = dt(CLAVE, st(tienda(o))!)
    return render(<TP datos={datos}><CP><FP>{await Inicio({ params: Promise.resolve({ clave: CLAVE }) })}</FP></CP></TP>)
  }
  it('con foto de muestra, la portada es la del giro y el fondo de la tienda, con la etiqueta «Foto de muestra»', async () => {
    const { container } = await pagina({ placeholder: 'velas', fondo: 'negro' })
    const img = container.querySelector('section[aria-label="Portada de muestra"] img')!
    expect(img.getAttribute('src')).toBe('/images/heros/tiendas/velas-negro.webp'); expect(container.querySelector('section[aria-label="Portada de muestra"]')?.textContent).toContain('Foto de muestra')
  })
  it('sin foto de muestra (o de un giro sin portada) no hay portada genérica', async () => {
    expect((await pagina({ fondo: 'beige' })).container.querySelector('section[aria-label="Portada de muestra"]')).toBeNull()
  })
})

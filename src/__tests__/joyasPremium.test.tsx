import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Beneficios } from '@/tienda-muestra/components/Beneficios'
import { BotonFavorito } from '@/tienda-muestra/components/BotonFavorito'
import { Buscador } from '@/tienda-muestra/components/Buscador'
import { CuentaVista } from '@/tienda-muestra/components/CuentaVista'
import { BuscarVista, FavoritosVista } from '@/tienda-muestra/components/ListaVistas'
import { Newsletter, correoValido } from '@/tienda-muestra/components/Newsletter'
import { Sugeridos } from '@/tienda-muestra/components/Sugeridos'
import { CarritoProvider } from '@/tienda-muestra/CarritoContext'
import { FavoritosProvider } from '@/tienda-muestra/FavoritosContext'
import { buscarPiezas, normalizar, piezasSugeridas } from '@/tienda-muestra/lib/buscar'
import { catalogo, piezaPorId } from '@/tienda-muestra/lib/catalogo'
import { TIENDA_MUESTRA, TiendaProvider, type DatosTienda } from '@/tienda-muestra/TiendaContext'
import { Logo } from '@/tienda-muestra/components/Logo'

const q = { valor: '' }
const push = vi.fn()
vi.mock('next/navigation', () => ({ usePathname: () => '/tienda-muestra', useRouter: () => ({ push }), useSearchParams: () => new URLSearchParams(q.valor ? { q: q.valor } : {}) }))

const conTodo = (ui: React.ReactNode, datos: DatosTienda = TIENDA_MUESTRA) => render(<TiendaProvider datos={datos}><CarritoProvider><FavoritosProvider>{ui}</FavoritosProvider></CarritoProvider></TiendaProvider>)
const prospecto: DatosTienda = { ...TIENDA_MUESTRA, id: 'abc', base: '/t/abc', prospecto: true, marca: { ...TIENDA_MUESTRA.marca, beneficios: undefined, cuenta: undefined, newsletter: undefined, unidad: 'producto' } }

beforeEach(() => { window.localStorage.clear(); push.mockClear(); q.valor = '' })

describe('buscador: la lógica', () => {
  it('encuentra por nombre, material, colección y descripción, sin importar acentos ni mayúsculas', () => {
    expect(buscarPiezas(catalogo, 'ÁGATA').map(p => p.id)).toContain('aretes-agata')
    expect(buscarPiezas(catalogo, 'perlas barrocas')[0].id).toBe('collar-cuentas')
    expect(buscarPiezas(catalogo, 'cuarzo').map(p => p.id)).toEqual(['pulsera-cuentas'])
    expect(buscarPiezas(catalogo, 'bolsas').map(p => p.coleccion)).toEqual(['bolsas', 'bolsas', 'bolsas'])
    expect(buscarPiezas(catalogo, 'lino').length).toBeGreaterThan(0)
    expect(normalizar('  Ágata Ñandú ')).toBe('agata nandu')
  })
  it('todas las palabras deben aparecer; sin texto o sin coincidencias, nada', () => {
    expect(buscarPiezas(catalogo, 'oro cuero')).toEqual([])
    expect(buscarPiezas(catalogo, '')).toEqual([]); expect(buscarPiezas(catalogo, '   ')).toEqual([]); expect(buscarPiezas(catalogo, 'zzzz')).toEqual([])
  })
  it('el nombre pesa más que los materiales, y estos más que la descripción', () => {
    const r = buscarPiezas(catalogo, 'luna').map(p => p.id)
    expect(r[0]).toBe('collar-luna')
  })
  it('sugeridos: nunca la misma pieza, dos de su colección y el resto de otras, sin repetir', () => {
    const pieza = piezaPorId('collar-luna')!
    const s = piezasSugeridas(catalogo, pieza, 4)
    expect(s).toHaveLength(4); expect(s.find(p => p.id === pieza.id)).toBeUndefined(); expect(new Set(s.map(p => p.id)).size).toBe(4)
    expect(s.filter(p => p.coleccion === pieza.coleccion)).toHaveLength(2)
    expect(piezasSugeridas({ colecciones: [], piezas: [catalogo.piezas[0]] }, catalogo.piezas[0])).toEqual([])
  })
})

describe('buscador: la pantalla', () => {
  it('abre el panel, muestra resultados en vivo con precio y manda a la página de resultados', () => {
    conTodo(<Buscador />)
    const boton = screen.getByRole('button', { name: 'Buscar' })
    expect(boton).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(boton); expect(boton).toHaveAttribute('aria-expanded', 'true')
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'perla' } })
    expect(screen.getByRole('link', { name: /Collar de Perlas Barrocas/ })).toHaveAttribute('href', '/tienda-muestra/pieza/collar-cuentas')
    expect(screen.getByRole('link', { name: /Ver los 1 resultados/ })).toHaveAttribute('href', '/tienda-muestra/buscar?q=perla')
    fireEvent.submit(screen.getByRole('search')); expect(push).toHaveBeenCalledWith('/tienda-muestra/buscar?q=perla')
  })
  it('sin coincidencias lo dice; con el campo vacío ofrece las colecciones; Escape cierra y devuelve el foco', () => {
    conTodo(<Buscador />)
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(screen.getByRole('link', { name: 'Aretes' })).toHaveAttribute('href', '/tienda-muestra/coleccion/aretes')
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzzz' } }); expect(screen.getByText(/Sin resultados para/)).toBeInTheDocument()
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' })
    expect(screen.queryByRole('searchbox')).toBeNull(); expect(screen.getByRole('button', { name: 'Buscar' })).toHaveFocus()
  })
  it('la página de resultados lee la búsqueda de la dirección y lista las piezas', () => {
    q.valor = 'plata'; conTodo(<BuscarVista />)
    expect(screen.getByRole('status')).toHaveTextContent(/resultados para “plata”/)
    expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(2)
  })
})

describe('favoritos', () => {
  it('el corazón guarda y quita, anuncia su estado y se queda guardado al recargar', () => {
    const { unmount } = conTodo(<BotonFavorito piezaId="collar-luna" nombre="Collar Media Luna" />)
    const b = () => screen.getByRole('button', { name: /Collar Media Luna/ })
    expect(b()).toHaveAttribute('aria-pressed', 'false'); expect(b()).toHaveAccessibleName('Guardar Collar Media Luna en favoritos')
    fireEvent.click(b()); expect(b()).toHaveAttribute('aria-pressed', 'true'); expect(b()).toHaveAccessibleName('Quitar Collar Media Luna de favoritos')
    expect(JSON.parse(window.localStorage.getItem('axj-fav:muestra')!)).toEqual(['collar-luna'])
    unmount(); conTodo(<BotonFavorito piezaId="collar-luna" nombre="Collar Media Luna" />)
    expect(b()).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(b()); expect(JSON.parse(window.localStorage.getItem('axj-fav:muestra')!)).toEqual([])
  })
  it('lo guardado que ya no existe en el catálogo, o está dañado, se ignora; cada tienda tiene sus favoritos', () => {
    window.localStorage.setItem('axj-fav:muestra', JSON.stringify(['collar-luna', 'ya-no-existe', 5]))
    conTodo(<FavoritosVista />)
    expect(screen.getByText(/1 pieza guardada/)).toBeInTheDocument()
    window.localStorage.setItem('axj-fav:muestra', '{no es json'); const otro = conTodo(<FavoritosVista />); expect(otro.getAllByText('Aún no has guardado nada.').length).toBeGreaterThan(0)
    expect(window.localStorage.getItem('axj-fav:abc')).toBeNull()
  })
  it('la página vacía invita a guardar y la de una tienda de prospecto habla de productos', () => {
    conTodo(<FavoritosVista />, prospecto)
    expect(screen.getByText('Aún no has guardado nada.')).toBeInTheDocument(); expect(screen.getByRole('link', { name: /Ver los productos/ })).toHaveAttribute('href', '/t/abc')
  })
  it('si el navegador no deja guardar, el corazón sigue funcionando en la página', () => {
    const espia = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('lleno') })
    conTodo(<BotonFavorito piezaId="aretes-gota" nombre="Aretes Gota" />)
    fireEvent.click(screen.getByRole('button')); expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true'); espia.mockRestore()
  })
})

describe('sugeridos, beneficios, boletín y logo', () => {
  it('la ficha sugiere cuatro piezas más, con enlaces a sus fichas', () => {
    conTodo(<Sugeridos pieza={piezaPorId('aretes-gota')!} />)
    expect(screen.getByRole('heading', { name: 'También te puede gustar' })).toBeInTheDocument()
    const enlaces = screen.getAllByRole('link').map(a => a.getAttribute('href'))
    expect(enlaces).toHaveLength(4); expect(enlaces.every(h => h!.startsWith('/tienda-muestra/pieza/'))).toBe(true); expect(enlaces).not.toContain('/tienda-muestra/pieza/aretes-gota')
  })
  it('los beneficios salen en Ax Joyas (envío, regalo, empaque, cambios) y no en una tienda de prospecto', () => {
    const a = conTodo(<Beneficios />)
    for (const t of ['Envío hasta tu hogar', 'Tarjetas de regalo', 'Empaque de regalo', 'Cambios y devoluciones']) expect(screen.getByRole('heading', { name: t })).toBeInTheDocument()
    a.unmount(); const b = conTodo(<Beneficios />, prospecto); expect(b.container.querySelector('ul')).toBeNull()
  })
  it('el boletín valida el correo, confirma sin guardar nada y avisa que es una muestra', () => {
    for (const bueno of ['ana@correo.com', ' ana@correo.mx ']) expect(correoValido(bueno)).toBe(true)
    for (const malo of ['', 'ana', 'ana@', 'ana@correo', '@correo.com', 'a b@correo.com']) expect(correoValido(malo)).toBe(false)
    conTodo(<Newsletter />)
    const campo = screen.getByLabelText('Tu correo')
    fireEvent.change(campo, { target: { value: 'mal' } }); fireEvent.submit(campo.closest('form')!)
    expect(screen.getByRole('alert')).toHaveTextContent('Escribe un correo válido'); expect(campo).toHaveAttribute('aria-invalid', 'true')
    fireEvent.change(campo, { target: { value: 'ana@correo.com' } }); expect(screen.queryByRole('alert')).toBeNull()
    fireEvent.submit(campo.closest('form')!)
    expect(screen.getByRole('status')).toHaveTextContent(/ana@correo.com.*muestra: no se guarda tu correo/)
    expect(window.localStorage.length).toBe(0)
  })
  it('el logo lleva su nombre accesible y el nombre en versalitas', () => {
    render(<Logo />); expect(screen.getByRole('img', { name: 'Ax Joyas' })).toBeInTheDocument()
    expect(screen.getByText('Ax Joyas')).toHaveStyle({ textTransform: 'uppercase' })
  })
})

describe('Mi cuenta (de muestra)', () => {
  it('deja claro que es de muestra, que no pide datos y que se compra como invitado; sin campos de acceso', () => {
    conTodo(<CuentaVista />)
    expect(screen.getByRole('note')).toHaveTextContent(/Pantalla de muestra.*no hay cuentas reales.*no se pide correo ni contraseña.*comprar como invitado/)
    expect(document.querySelector('input[type=password], input[type=email]')).toBeNull()
    expect(screen.getByRole('link', { name: 'Seguir comprando como invitado' })).toHaveAttribute('href', '/tienda-muestra')
  })
  it('muestra pedidos de ejemplo con totales correctos y navega por pestañas con el teclado', () => {
    conTodo(<CuentaVista />)
    expect(screen.getByRole('tab', { name: /Pedidos/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByRole('article')).toHaveLength(2)
    const p = catalogo.piezas, total1 = Math.min(...p[0].variantes.map(v => v.precio)) + Math.min(...p[3].variantes.map(v => v.precio)) + 79
    expect(screen.getByRole('article', { name: 'Pedido AXJ-MUESTRA-48213' })).toHaveTextContent(`$${total1.toLocaleString('es-MX')}`)
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: /Direcciones/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Dirección de ejemplo'); expect(screen.getByRole('button', { name: 'Agregar dirección' })).toBeDisabled()
    fireEvent.click(screen.getByRole('tab', { name: /Mis datos/ })); expect(screen.getByRole('tabpanel')).toHaveTextContent('Datos inventados')
  })
  it('la pestaña de favoritos muestra los que de verdad guardaste', () => {
    window.localStorage.setItem('axj-fav:muestra', JSON.stringify(['collar-piedra']))
    conTodo(<CuentaVista />)
    fireEvent.click(screen.getByRole('tab', { name: /Favoritos/ }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Collar Piedra Rodada')
  })
  it('solo Ax Joyas tiene "Mi cuenta"; las tiendas de prospectos no', () => {
    expect(TIENDA_MUESTRA.marca.cuenta).toBe(true); expect(prospecto.marca.cuenta).toBeFalsy()
  })
})

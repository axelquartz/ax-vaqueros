import { describe, expect, it } from 'vitest'
import { ambienteDeMenu, giroDeMenu, portadaDeMenu, portadasDeMenu, GIROS_CON_FOTO } from '@/lib/herosMenu'

describe('giro del menú para su portada de muestra', () => {
  it.each([
    ['Cortes Selectos República', 'Carnicería con cortes de res, carnes exóticas y gorditas', 'cortes'],
    ['Carnitas El Paly', 'Carnitas tradicionales, servidas en tacos suaves y tortas ahogadas', 'tacos'],
    ['Pizzería Da Marco', 'Pizzas al horno de leña', 'pizza'],
    ['Brasa Burger', 'Hamburguesas de la casa', 'hamburguesas'],
    ['Monchoso Roll', 'Sushi culichi y rolls', 'sushi'],
    ['Vaquero Wings', 'Alitas y boneless en Zapopan', 'alitas'],
    ['Café Grano', 'Café de especialidad y desayunos', 'cafe'],
    ['Dulce Tentación', 'Postres, pasteles y helados', 'postres'],
    ['Mariscos El Güero', 'Ceviche, aguachiles y camarones', 'mariscos'],
    ['Jukino Ramen', 'Ramen y dumplings', 'ramen'],
    ['Pollos Asados El Petacón', 'Pollo asado y rostizado', 'pollo'],
    ['La Lupita', 'Desayunos, chilaquiles y molletes', 'desayunos'],
    ['La Cantina', 'Cervecería y botanas', 'cantina'],
    ['Nevería Polar', 'Helados, paletas y nieves', 'helados'],
  ])('%s → %s', (nombre, vende, giro) => expect(giroDeMenu({ nombre, vende })).toBe(giro))

  it('el nombre y lo que vende pesan más que un platillo suelto de la carta', () => {
    expect(giroDeMenu({ nombre: 'La Parrilla del Sur', vende: 'Cortes y asado', platillos: ['Hamburguesa', 'Papas fritas'] })).toBe('cortes')
  })
  it('usa las categorías y platillos cuando el nombre no dice nada', () => {
    expect(giroDeMenu({ nombre: 'Casa Lupe', vende: '', categorias: ['Tacos', 'Bebidas'], platillos: ['Taco de birria', 'Taco al pastor'] })).toBe('tacos')
  })
  it('sin coincidencias no inventa un giro: portada y ambiente generales', () => {
    const g = giroDeMenu({ nombre: 'Casa Lupe', vende: 'Comida casera' })
    expect(g).toBeNull()
    expect(portadaDeMenu(g)).toBe('/images/heros/menus/ambiente-general.webp')
    expect(ambienteDeMenu(g)).toBe('/images/heros/menus/ambiente-general.webp')
  })
  it('cada giro con foto apunta a su portada y a un ambiente que existen; los demás caen al interior general', async () => {
    const { existsSync } = await import('node:fs'); const { join } = await import('node:path')
    for (const g of GIROS_CON_FOTO) {
      for (const ruta of [portadaDeMenu(g), ambienteDeMenu(g)]) expect(existsSync(join(process.cwd(), 'public', ruta)), ruta).toBe(true)
    }
    for (const g of ['mariscos', 'ramen', 'pollo', 'desayunos', 'cantina', 'helados'] as const) {
      expect(portadasDeMenu(g)).toEqual(['/images/heros/menus/ambiente-general.webp'])
      expect(existsSync(join(process.cwd(), 'public', ambienteDeMenu(g))), ambienteDeMenu(g)).toBe(true)
    }
  })
})

import { describe, expect, it } from 'vitest'
import { ambienteDeMenu, giroDeMenu, portadaDeMenu } from '@/lib/herosMenu'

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
  it('cada giro apunta a su portada y a un ambiente que existe', async () => {
    const { existsSync } = await import('node:fs'); const { join } = await import('node:path')
    for (const g of ['cortes', 'tacos', 'pizza', 'hamburguesas', 'sushi', 'alitas', 'cafe', 'postres'] as const) {
      for (const ruta of [portadaDeMenu(g), ambienteDeMenu(g)]) expect(existsSync(join(process.cwd(), 'public', ruta)), ruta).toBe(true)
    }
  })
})

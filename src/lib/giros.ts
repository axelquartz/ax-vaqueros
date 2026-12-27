/** Giros del sitio de demos: cada uno es un demo completo (marca, menú y pedidos de ejemplo) bajo su propia ruta. */
export const GIROS = [
  { id: 'vaquero', nombre: 'Alitas', ruta: '/' },
  { id: 'brasa', nombre: 'Hamburguesas', ruta: '/g/brasa' },
  { id: 'grano', nombre: 'Café', ruta: '/g/grano' },
  { id: 'dulce', nombre: 'Postres', ruta: '/g/dulce' },
  /** Demo con el menú real de un negocio (Jukino): solo se abre desde su liga /d/<clave>, no aparece en el selector de giros. */
  { id: 'jukino', nombre: 'Jukino (ramen)', ruta: '/g/jukino', soloLiga: true },
  { id: 'petacon', nombre: 'El Petacón (pollo asado)', ruta: '/g/petacon', soloLiga: true },
  { id: 'monchoso', nombre: 'Monchoso Roll (sushi culichi)', ruta: '/g/monchoso', soloLiga: true },
  /** Motor de los demos con menú propio: el menú, la marca y los datos vienen del paquete v2 (leído de la base), no de la piel. */
  { id: 'base', nombre: 'Demo personalizado', ruta: '/g/base', soloLiga: true },
] as const

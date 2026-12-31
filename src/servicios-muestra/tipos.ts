/** Una página de servicios de muestra (despachos, consultorios, contadores, arquitectos…): lo único que necesita la plantilla para dibujarse. */
export interface DatosServicios {
  nombre: string
  /** Logotipo de texto: nombre en mayúsculas y, al lado, el tipo de negocio. Con `logo` (imagen) se usa la imagen. */
  marca: { principal: string; sub: string }
  logo?: string
  logoTexto?: boolean
  /** Color de la marca (se aclara solo si no se lee sobre fondo oscuro). */
  color: string
  /** Segundo tono (filetes y acentos fríos). Sin él, el mismo color. */
  color2?: string
  /** Tema de colores: carbón (oscuro, el de siempre), marfil (claro) o medianoche (azul oscuro). */
  tema?: 'carbon' | 'marfil' | 'medianoche'
  tipografia: 'formal' | 'rustica' | 'moderna' | 'condensada'
  hero: { etiqueta: string; titulo: [string, string]; texto: string; tarjeta?: { k: string; v: string; s: string } }
  cinta: string[]
  areas: { titulo: string; encabezado: string; texto: string; areas: { nombre: string; texto: string; tags: string }[] }
  despacho: { etiqueta: string; titulo: [string, string]; parrafos: string[]; datos?: { v: string; t: string }[]; firma?: { nombre: string; cargo: string } }
  consulta: { etiqueta: string; titulo: [string, string]; texto: string; pasos: { titulo: string; texto: string }[]; costos?: { k: string; v: string; s: string; d: string; hl: boolean }[]; nota?: string }
  equipo: { etiqueta: string; titulo: string; texto: string; nota: string; personas: { ini: string; nombre: string; cargo: string; texto: string; tags: string }[] }
  principios?: { titulo: [string, string]; texto: string }[]
  preguntas: { p: string; r: string }[]
  contacto: { titulo: [string, string]; texto: string; datos: { k: string; v: string; nota: string }[]; sub: string; privacidad: string }
  /** Nombre del botón y de la primera cita: «primera consulta»… */
  consultaNombre: string
  pie: { acerca: string; legal: string }
  fotos: { portada: string | null; biblioteca: string | null; fachada: string | null; retratos: (string | null)[]; /** Fotos que se turnan en la portada después de `portada` (solo con foto de muestra: lleva una sola etiqueta). */ carrusel?: { src: string; alt: string }[] }
  aviso: { arriba: string; medio: string }
  /** Para Gravitas: «Foto de muestra» con su descripción; para un prospecto, el recuadro dice qué foto irá. */
  fotoAlt: { portada: string; biblioteca: string; fachada: string; retratos: string[] }
  dialogos: { whatsapp: string; cita: string }
}

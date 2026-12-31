import { fotosHeroServicios } from '@/lib/heros'
import { leerDemo, type PaqueteServicios, type TipoServicio } from '@/lib/demoPaquete'
import type { DatosServicios } from '@/servicios-muestra/tipos'

/** Lo que cambia de palabras según el tipo de negocio de servicios. Todo es texto de ejemplo, sin cifras, plazos ni promesas de resultados. */
const VOCAB: Record<TipoServicio, { que: string; tituloServicios: string; consulta: string; equipo: string; titulo: [string, string]; texto: string; ayuda: string }> = {
  legal: { que: 'Despacho jurídico', tituloServicios: 'Áreas de práctica', consulta: 'Primera consulta', equipo: 'Quiénes te atienden', titulo: ['Asesoría clara', 'para decisiones importantes.'], texto: 'Te explicamos cada paso en palabras sencillas para que decidas con información.', ayuda: 'tu situación' },
  contable: { que: 'Despacho contable', tituloServicios: 'Servicios', consulta: 'Primera asesoría', equipo: 'Quiénes te atienden', titulo: ['Tus números en orden,', 'sin complicaciones.'], texto: 'Te explicamos tus obligaciones y tus opciones de forma clara.', ayuda: 'tu situación fiscal o contable' },
  salud: { que: 'Consultorio', tituloServicios: 'Servicios', consulta: 'Primera consulta', equipo: 'Quiénes te atienden', titulo: ['Atención cercana', 'para cuidar de ti.'], texto: 'Un espacio tranquilo donde te escuchamos y te explicamos todo con claridad.', ayuda: 'lo que necesitas' },
  arquitectura: { que: 'Estudio de arquitectura', tituloServicios: 'Servicios', consulta: 'Primera reunión', equipo: 'Quiénes te atienden', titulo: ['Espacios pensados', 'para cómo vives.'], texto: 'Platicamos tu idea, tu terreno y tu presupuesto para plantear el mejor camino.', ayuda: 'tu proyecto' },
  otros: { que: 'Servicios profesionales', tituloServicios: 'Servicios', consulta: 'Primera consulta', equipo: 'Quiénes te atienden', titulo: ['Un servicio cercano,', 'claro y a tu medida.'], texto: 'Te escuchamos, te explicamos las opciones y tú decides cómo seguir.', ayuda: 'lo que necesitas' },
}

/** Convierte el paquete (ya validado) en los datos de la plantilla de servicios. Lo que el negocio no dio se rellena con texto genérico y marcado como ejemplo: sin cifras, plazos, precios, testimonios ni promesas de resultados. */
export function datosDeServicios(p: PaqueteServicios): DatosServicios {
  const v = VOCAB[p.giro]
  const consulta = v.consulta.toLowerCase()
  const genericas = p.heroGiro ? fotosHeroServicios(p.heroGiro) : null
  const dato = (valor: string, vacio: string) => ({ v: valor || vacio, nota: valor ? 'Dato del negocio' : 'Por completar' })
  return {
    nombre: p.nombre,
    marca: { principal: p.nombre.toUpperCase(), sub: v.que },
    ...(p.logo ? { logo: p.tema === 'marfil' && p.logoClaro ? p.logoClaro : p.logo } : {}),
    ...(p.logoTexto ? { logoTexto: true } : {}),
    color: p.color,
    ...(p.tema ? { tema: p.tema } : {}),
    tipografia: p.perfil?.tipografia ?? 'formal',
    hero: { etiqueta: p.ciudad ? `${v.que} · ${p.ciudad}` : v.que, titulo: v.titulo, texto: p.historia || v.texto },
    cinta: [...p.servicios.slice(0, 5).map(s => s.nombre), 'Página de muestra hecha por Ax Robles'],
    areas: { titulo: v.tituloServicios, encabezado: 'Lo que hacemos', texto: 'Estos son los servicios de tu negocio. Se pueden ajustar, agregar o quitar.', areas: p.servicios.slice(0, 8).map(s => ({ nombre: s.nombre, texto: s.texto || 'Aquí iría la descripción de este servicio.', tags: '' })) },
    despacho: { etiqueta: 'Nosotros', titulo: ['Conócenos', 'antes de la cita.'], parrafos: [p.historia || 'Aquí iría la historia de tu negocio: quiénes son, desde cuándo trabajan y cómo atienden.'] },
    consulta: {
      etiqueta: 'Cómo trabajamos', titulo: ['Así es tu', consulta], texto: 'Un camino claro, desde tu primer mensaje hasta la cita.',
      pasos: [
        { titulo: 'Nos escribes', texto: `Por WhatsApp o por el formulario, cuentas ${v.ayuda} en pocas líneas.` },
        { titulo: 'Agendamos', texto: 'Elegimos un día y una hora que te acomoden.' },
        { titulo: 'Platicamos', texto: 'Escuchamos, revisamos lo que traigas y te explicamos tus opciones.' },
        { titulo: 'Tú decides', texto: 'Recibes una propuesta clara y decides cómo seguir.' },
      ],
    },
    equipo: { etiqueta: v.equipo, titulo: 'El equipo', texto: 'Aquí presentaríamos a las personas de tu negocio, con su especialidad.', nota: 'Ejemplo: en tu página real van los nombres y las fotos de tu equipo.', personas: [0, 1, 2].map(() => ({ ini: '·', nombre: 'Nombre y apellido', cargo: 'Cargo o especialidad', texto: 'Una frase breve sobre cómo atiende esta persona.', tags: '' })) },
    preguntas: [
      { p: `¿Qué pasa en la ${consulta}?`, r: 'Platicamos, revisamos lo que traigas y te explicamos tus opciones.' },
      { p: `¿Cuánto cuesta la ${consulta}?`, r: 'Aquí aparecería el costo real (o que es sin costo), sin letras chiquitas. Lo define cada negocio.' },
      { p: '¿Qué debo llevar a la cita?', r: 'Aquí se listaría lo que conviene tener a la mano.' },
      { p: '¿Atienden a distancia?', r: 'Aquí se diría cómo atiende el negocio: en su local, a distancia o ambos.' },
    ],
    consultaNombre: consulta,
    contacto: {
      titulo: ['Agenda tu', consulta], texto: `Elige ${v.tituloServicios === 'Servicios' ? 'el servicio' : 'el área'} y un día que te acomode.`,
      datos: [
        { k: 'Dirección', ...dato(p.ficha.direccion, 'Aquí iría tu dirección') },
        { k: 'Horario', ...dato(p.ficha.horario, 'Aquí iría tu horario') },
        { k: 'Teléfono y WhatsApp', v: 'Aquí irá tu número', nota: 'Dato de muestra' },
        { k: 'Correo', v: 'Aquí irá tu correo', nota: 'Dato de muestra' },
      ],
      sub: 'Formulario de muestra: no envía nada.', privacidad: 'En tu página real, tus datos se usarían solo para contactarte.',
    },
    pie: { acerca: `${v.que}${p.ciudad ? ` en ${p.ciudad}` : ''}. Página de muestra.`, legal: 'Página de muestra: los textos genéricos y los datos de ejemplo se cambian por los reales del negocio.' },
    // Foto real del negocio si la hay; si no, la portada genérica de su giro (de muestra); si no, el recuadro.
    fotos: { portada: p.fotos.portada ?? genericas?.portada ?? null, biblioteca: p.fotos.biblioteca ?? genericas?.biblioteca ?? null, fachada: p.fotos.fachada ?? genericas?.fachada ?? null, retratos: [] },
    fotoAlt: { portada: 'Foto principal del negocio', biblioteca: 'Foto del espacio de trabajo', fachada: 'Foto del local', retratos: [] },
    aviso: { arriba: `Página de muestra para ${p.nombre}`, medio: 'Hecha por Ax Robles con datos públicos y textos de ejemplo' },
    dialogos: { whatsapp: 'En tu página real, este botón abriría un chat de WhatsApp con tu número, con un mensaje ya escrito.', cita: 'Como es una página de muestra, la solicitud no se envió. En tu página real te llegaría al momento.' },
  }
}

export type CargaServicios = { estado: 'ok'; paquete: PaqueteServicios; datos: DatosServicios } | { estado: 'no_existe' } | { estado: 'error' }
export async function cargarServicios(clave: string): Promise<CargaServicios> {
  const l = await leerDemo(clave)
  if (l.estado !== 'ok') return l
  if (l.dato.tipo !== 'servicios') return { estado: 'no_existe' }
  return { estado: 'ok', paquete: l.dato.paquete, datos: datosDeServicios(l.dato.paquete) }
}

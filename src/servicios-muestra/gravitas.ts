import type { DatosServicios } from './tipos'

const F = '/images/servicios-muestra'
/** «Gravitas Firma Legal»: el ejemplo de página de servicios de Ax Robles. Firma inventada; personas, precios, fotos y datos de contacto son de muestra. */
export const GRAVITAS: DatosServicios = {
  nombre: 'Gravitas Firma Legal',
  marca: { principal: 'GRAVITAS', sub: 'Firma Legal' },
  color: '#a8916c',
  color2: '#8e99a4',
  tipografia: 'formal',
  hero: {
    etiqueta: 'Derecho familiar, mercantil y laboral · Guadalajara',
    titulo: ['Decisiones difíciles,', 'tomadas con claridad.'],
    texto: 'Te explicamos tu situación en palabras simples, qué opciones tienes y cuánto cuesta cada una. Por escrito, antes de empezar.',
    tarjeta: { k: 'Primera consulta', v: '45 minutos', s: 'En la oficina o por videollamada' },
  },
  cinta: ['Honorarios por escrito', 'Consulta en oficina o en línea', 'Secreto profesional', 'Pagos en parcialidades', 'Factura', 'Página de muestra hecha por Ax Robles'],
  areas: {
    titulo: 'Áreas de práctica', encabezado: 'Seis materias, un mismo criterio',
    texto: 'Atendemos a personas, familias y empresas chicas y medianas. Si tu asunto no es de nuestras áreas, te decimos con quién acudir.',
    areas: [
      { nombre: 'Familiar', texto: 'Divorcios, pensión alimenticia, guarda y custodia, convivencias y reconocimiento de paternidad.', tags: 'Divorcio · Pensión · Custodia' },
      { nombre: 'Mercantil y empresas', texto: 'Constitución de sociedades, contratos con clientes y proveedores, y cobranza judicial.', tags: 'Sociedades · Contratos · Cobranza' },
      { nombre: 'Laboral para patrones', texto: 'Contratos y reglamentos de trabajo, finiquitos bien hechos y defensa ante el Centro de Conciliación.', tags: 'Contratos · Finiquitos · Conciliación' },
      { nombre: 'Inmobiliario', texto: 'Revisión de compraventas y arrendamientos, escrituración y problemas con inmuebles.', tags: 'Compraventa · Renta · Escrituras' },
      { nombre: 'Sucesiones', texto: 'Testamentos, juicios sucesorios y adjudicación de bienes con la menor carga posible para la familia.', tags: 'Testamento · Herencias' },
      { nombre: 'Amparo y administrativo', texto: 'Defensa frente a actos de autoridad, multas, clausuras y trámites con el gobierno.', tags: 'Amparo · Multas · Permisos' },
    ],
  },
  despacho: {
    etiqueta: 'El despacho', titulo: ['Pocos asuntos,', 'bien llevados.'],
    parrafos: [
      'Somos un despacho chico a propósito. Hablas siempre con el abogado que lleva tu asunto, conoces cada paso antes de darlo y recibes noticias sin tener que preguntar.',
      'Preferimos decirte con honestidad qué es realista esperar, aunque no sea lo que quieres oír, a prometerte un resultado que nadie puede garantizar.',
    ],
    datos: [{ v: '3', t: 'abogados que llevan tu asunto en persona' }, { v: '6', t: 'áreas de práctica' }, { v: '45 min', t: 'de primera consulta, en oficina o en línea' }],
    firma: { nombre: 'Mariana Lerma', cargo: 'Socia directora' },
  },
  consulta: {
    etiqueta: 'Cómo trabajamos', titulo: ['Así es tu', 'primera consulta'],
    texto: 'Sales sabiendo qué opciones tienes, qué riesgos hay y cuánto cuesta seguir. Sin letra chiquita.',
    pasos: [
      { titulo: 'Agendas', texto: 'Eliges día y modalidad. Te confirmamos la hora el mismo día hábil.' },
      { titulo: 'Nos cuentas', texto: 'En 45 minutos revisamos tu situación y los documentos que tengas.' },
      { titulo: 'Propuesta escrita', texto: 'Te enviamos opciones, riesgos y honorarios de cada etapa.' },
      { titulo: 'Tú decides', texto: 'Si contratas, te avisamos de cada avance hasta cerrar el asunto.' },
    ],
    costos: [
      { k: 'Primera consulta', v: '$700', s: '45 min', d: 'Se descuenta de tus honorarios si decides contratarnos.', hl: true },
      { k: 'Revisión de contrato', v: '$1,800', s: 'desde', d: 'Con observaciones por escrito en tres días hábiles.', hl: false },
      { k: 'Asuntos en juicio', v: 'A medida', s: '', d: 'Propuesta por etapas, por escrito y en parcialidades.', hl: false },
    ],
    nota: 'Honorarios de ejemplo para esta muestra. En la página real los define el despacho.',
  },
  equipo: {
    etiqueta: 'Quiénes te atienden', titulo: 'El equipo',
    texto: 'Tres abogados, cada uno con sus materias. El que te recibe es el que lleva tu asunto de principio a fin.',
    nota: 'Nombres y fotos de muestra. En la página real van las fotos y los datos del equipo del despacho.',
    personas: [
      { ini: 'ML', nombre: 'Mariana Lerma', cargo: 'Socia directora', texto: 'Lleva los asuntos familiares y sucesorios, con calma y con discreción.', tags: 'Familiar · Sucesiones · Inmobiliario' },
      { ini: 'AP', nombre: 'Andrés Pacheco', cargo: 'Socio', texto: 'Acompaña a empresas chicas en contratos, sociedades y cobranza.', tags: 'Mercantil · Contratos · Cobranza' },
      { ini: 'SA', nombre: 'Sofía Arreola', cargo: 'Asociada', texto: 'Asesora a patrones en temas laborales y lleva los amparos del despacho.', tags: 'Laboral · Amparo · Administrativo' },
    ],
  },
  principios: [
    { titulo: ['Claridad antes', 'que tecnicismos'], texto: 'Te explicamos cada paso y cada documento antes de que lo firmes.' },
    { titulo: ['Honorarios', 'por escrito'], texto: 'Sabes desde el inicio cuánto cuesta cada etapa y qué incluye.' },
    { titulo: ['Discreción', 'total'], texto: 'Lo que nos cuentas queda protegido por el secreto profesional, aunque no nos contrates.' },
  ],
  preguntas: [
    { p: '¿La primera consulta tiene costo?', r: 'Sí. Cuesta $700 y dura 45 minutos. Si decides contratarnos, ese monto se descuenta de tus honorarios.' },
    { p: '¿Me pueden asegurar que voy a ganar?', r: 'No. Ningún abogado puede prometer un resultado. Lo que sí hacemos es explicarte con honestidad tus opciones, los riesgos y lo que es realista esperar.' },
    { p: '¿Atienden en línea?', r: 'Sí. Puedes tener la consulta por videollamada y enviarnos tus documentos por correo o WhatsApp.' },
    { p: '¿Qué llevo a la primera consulta?', r: 'Tu identificación y cualquier documento relacionado: contratos, notificaciones, actas o mensajes. Si no tienes nada, ven igual y te decimos qué conseguir.' },
    { p: '¿Cómo se cobran los honorarios?', r: 'Por etapas y por escrito. Sabes cuánto cuesta cada parte antes de empezar y puedes pagar en parcialidades. Emitimos factura.' },
    { p: '¿Lo que les cuento es confidencial?', r: 'Sí. Todo lo que nos compartas está protegido por el secreto profesional, aunque no nos contrates.' },
  ],
  contacto: {
    titulo: ['Agenda tu', 'primera consulta'],
    texto: 'Elige el área y un día que te acomode. Te confirmamos la hora por WhatsApp.',
    datos: [
      { k: 'Oficina', v: 'Col. Providencia, Guadalajara', nota: 'Dirección de muestra' },
      { k: 'Horario', v: 'Lunes a viernes, 9:00 a 18:00', nota: 'Sábados con cita' },
      { k: 'Teléfono y WhatsApp', v: '33 5550 1234', nota: 'Número de muestra' },
      { k: 'Correo', v: 'contacto@gravitas-ejemplo.mx', nota: 'Correo de muestra' },
    ],
    sub: 'La consulta puede ser en la oficina o por videollamada.', privacidad: 'Tus datos se usan solo para contactarte.',
  },
  consultaNombre: 'primera consulta',
  pie: { acerca: 'Despacho de muestra en Guadalajara. Derecho familiar, mercantil, laboral, inmobiliario, sucesiones y amparo.', legal: 'Gravitas Firma Legal es una marca inventada. Personas, precios, fotos y datos de contacto son de muestra.' },
  fotos: {
    carrusel: [
      { src: `${F}/carrusel-sala.webp`, alt: 'Un abogado mira la ciudad al atardecer desde la sala de juntas del despacho' },
      { src: `${F}/carrusel-portales.webp`, alt: 'Un abogado cruza unos portales de cantera de noche, iluminados por faroles' },
    ],
    portada: `${F}/portada.webp`, biblioteca: `${F}/biblioteca.webp`, fachada: `${F}/fachada.webp`, retratos: [`${F}/retrato-1.webp`, `${F}/retrato-2.webp`, `${F}/retrato-3.webp`] },
  fotoAlt: {
    portada: 'Dos abogados caminan por unos portales de cantera al atardecer',
    biblioteca: 'Biblioteca del despacho con estantes de nogal y un sillón de piel',
    fachada: 'Fachada de cantera de la oficina con una jacaranda',
    retratos: ['Abogada de espaldas junto a una ventana de su oficina', 'Manos de un abogado revisando un contrato en un escritorio de nogal', 'Abogada con abrigo camel y una carpeta bajo los portales'],
  },
  aviso: { arriba: 'Página de muestra hecha por Ax Robles', medio: 'El despacho, las personas y los datos son inventados' },
  dialogos: { whatsapp: 'En la página real, este botón abre un chat de WhatsApp con el despacho, con un mensaje ya escrito.', cita: 'Como es una página de muestra, la solicitud no se envió. En la página real le llega al despacho al momento y te confirman la hora por WhatsApp.' },
}

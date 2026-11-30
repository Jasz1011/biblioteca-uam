import type { PageLink } from "@/components/page-shell";

export const officialLibraryUrl = "https://biblioteca.uam.edu.ni/";
export const officialAboutUrl = "https://biblioteca.uam.edu.ni/nosotros/";
export const officialModelUrl = "https://biblioteca.uam.edu.ni/modelo-y-reglamento/";
export const openAccessUrl = "https://biblioteca.uam.edu.ni/busqueda/";
export const institutionalAccessUrl = "https://biblioteca.uam.edu.ni/intranet/";
export const catalogUrl = "https://biblioteca.uam.edu.ni:8000/";
export const repositoryUrl = "https://acervo.uam.edu.ni/";
export const protectedRepositoryPath = "/api/access/repository";
export const journalsUrl = "https://portalderevistas.uam.edu.ni/";
export const trainingFormUrl =
  "https://forms.office.com/Pages/ResponsePage.aspx?id=Qeo4uIW0_0m7RHlo1GLpqd61Xx2yxOJFlt_83HVcOvRUOEpEVks4U0RDU0NPREpQQUlKUUNBRlFBRi4u&origin=QRCode";
export const suggestionsFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLSeTr5tzEUekH1RQGPfbFc5YYVNo7lyVsp_bkY5QffSsR9RURQ/viewform?usp=preview";
export const libraryRulesUrl =
  "https://biblioteca.uam.edu.ni/doc/pac/Reglamento_Biblioteca_30102020.pdf";

export const librarySectionLinks: PageLink[] = [
  { label: "Sobre la Biblioteca", href: "/biblioteca" },
  { label: "Modelo y reglamento", href: "/modelo-y-reglamento" },
  { label: "Preguntas frecuentes", href: "/preguntas-frecuentes" },
  { label: "Contacto", href: "/contacto" }
];

export const discoverySectionLinks: PageLink[] = [
  { label: "Recursos", href: "/recursos" },
  { label: "Acceso abierto", href: "/busqueda" },
  { label: "Material bibliográfico", href: "/material-bibliografico" },
  { label: "BiblioDrive", href: "/bibliodrive" },
  { label: "Boletines", href: "/boletines-y-estadisticas" }
];

export const serviceSectionLinks: PageLink[] = [
  { label: "Todos los servicios", href: "/servicios" },
  { label: "Capacitaciones y talleres", href: "/capacitaciones-y-talleres" },
  { label: "Asesorías en línea", href: "/servicios/asesoria-bibliografica" },
  { label: "Reserva de sala", href: "/servicios/reserva-de-espacios" }
];

export const researchSectionLinks: PageLink[] = [
  { label: "Catálogo bibliográfico", href: "/catalogo" },
  { label: "Repositorio institucional", href: "/tesis" },
  { label: "Revistas UAM", href: "/revistas" },
  { label: "Buscar en el portal", href: "/buscar" }
];

export const communitySectionLinks: PageLink[] = [
  { label: "Historias de Biblioteca", href: "/noticias" },
  { label: "Eventos", href: "/eventos" },
  { label: "Capacitaciones", href: "/capacitaciones-y-talleres" },
  { label: "Contacto", href: "/contacto" }
];

export const subscriptionDatabases = [
  {
    id: "vlex",
    name: "vLex",
    area: "Derecho",
    description: "Información jurídica, normativa y jurisprudencia para consulta académica.",
    href: "https://vlex.com/",
    logo: "/images/uam-library/databases/vlex.svg",
    logoWidth: 220,
    logoHeight: 136,
    logoTreatment: "direct"
  },
  {
    id: "digitalia",
    name: "DIGITALIA",
    area: "Libros y revistas",
    description: "Colecciones académicas en español para lectura e investigación.",
    href: "https://www.digitaliapublishing.com/",
    logo: "/images/uam-library/databases/digitalia.png",
    logoWidth: 132,
    logoHeight: 95,
    logoTreatment: "framed"
  },
  {
    id: "elibro",
    name: "eLibro",
    area: "Biblioteca digital",
    description: "Libros académicos y textos de apoyo disponibles mediante suscripción.",
    href: "https://www.elibro.com/",
    logo: "/images/uam-library/databases/elibro.svg",
    logoWidth: 241,
    logoHeight: 67,
    logoTreatment: "framed"
  },
  {
    id: "ebscohost",
    name: "EBSCOhost",
    area: "Investigación académica",
    description: "Artículos, revistas y bases especializadas para trabajos de investigación.",
    href: "https://search.ebscohost.com/",
    logo: "/images/uam-library/databases/ebsco.svg",
    logoWidth: 238,
    logoHeight: 54,
    logoTreatment: "framed"
  },
  {
    id: "ebooks-7-24",
    name: "eBooks 7/24",
    area: "Libros electrónicos",
    description: "Libros electrónicos en español para estudio, docencia y consulta.",
    href: "https://www.ebooks7-24.com/",
    logo: "/images/uam-library/databases/ebooks-7-24.png",
    logoWidth: 600,
    logoHeight: 600,
    logoTreatment: "framed"
  },
  {
    id: "accessmedicina",
    name: "AccessMedicina",
    area: "Ciencias de la salud",
    description: "Libros, referencias y recursos especializados para el área médica.",
    href: "https://accessmedicina.mhmedical.com/",
    logo: "/images/uam-library/databases/access-medicina.svg",
    logoWidth: 240,
    logoHeight: 60,
    logoTreatment: "framed"
  }
] as const;

export const openAccessAreas = [
  "Educación e investigación",
  "Artes, ciencias sociales, periodismo e información",
  "Tecnologías de la información y la comunicación",
  "Ingeniería, industria y construcción",
  "Administración de empresas y derecho",
  "Ciencias naturales, matemáticas y estadística",
  "Agricultura, silvicultura, pesca y veterinaria",
  "Salud y bienestar"
] as const;

export const biblioDriveCollections = [
  {
    title: "Emprendedores",
    description: "Selección temática de materiales para iniciativas y proyectos de emprendimiento."
  },
  {
    title: "Libros y guías temáticas",
    description:
      "Material organizado por educación, ciencias sociales, salud, tecnología y administración."
  },
  {
    title: "Tesis de grado",
    description: "Accesos organizados por áreas académicas publicados por la Biblioteca."
  },
  {
    title: "Tesis de posgrado",
    description:
      "Colección de trabajos de posgrado disponible desde el espacio oficial de BiblioDrive."
  }
] as const;

export const bulletinPeriods = [
  "I semestre 2022",
  "II semestre 2022",
  "I trimestre 2023",
  "II trimestre 2023",
  "III trimestre 2023",
  "IV trimestre 2023",
  "I trimestre 2024",
  "I semestre 2024",
  "II semestre 2024"
] as const;

export const libraryServices = [
  {
    title: "Préstamo de material bibliográfico",
    description:
      "Consulta de material físico en sala y préstamo a domicilio conforme al reglamento.",
    meta: "Colecciones",
    href: "/catalogo",
    action: "Abrí el catálogo"
  },
  {
    title: "Préstamo interbibliotecario",
    description:
      "Solicitud de material disponible en bibliotecas miembros del sistema universitario.",
    meta: "Acompañamiento",
    href: "/contacto",
    action: "Consultá al equipo"
  },
  {
    title: "Reserva de sala Rubén Darío",
    description: "Espacio de lectura y trabajo para la comunidad UAM, sujeto a disponibilidad.",
    meta: "Espacios",
    href: "/servicios/reserva-de-espacios",
    action: "Conocé cómo reservar"
  },
  {
    title: "Computadoras y auriculares",
    description: "Equipos de apoyo disponibles para el trabajo académico dentro de la Biblioteca.",
    meta: "En sala",
    href: "/contacto",
    action: "Consultá disponibilidad"
  },
  {
    title: "Bases de datos por suscripción",
    description:
      "Colecciones académicas especializadas con acceso para la comunidad universitaria.",
    meta: "Recursos digitales",
    href: "/material-bibliografico",
    action: "Explorá las bases"
  },
  {
    title: "Asesorías en línea",
    description: "Orientación personalizada para encontrar, evaluar y utilizar información.",
    meta: "Referencia",
    href: "/servicios/asesoria-bibliografica",
    action: "Solicitá apoyo"
  },
  {
    title: "Capacitaciones y talleres",
    description: "Formación en bases de datos, Normas APA y gestores bibliográficos.",
    meta: "Formación",
    href: "/capacitaciones-y-talleres",
    action: "Conocé la formación"
  },
  {
    title: "Boletines y repositorio",
    description: "Novedades bibliográficas y producción académica preservada por la UAM.",
    meta: "Publicaciones",
    href: "/boletines-y-estadisticas",
    action: "Consultá los boletines"
  }
] as const;

export const verifiedNews = [
  {
    title: "Estudiante de Psicología presenta su primera obra literaria en el Club de Lectura UAM",
    description:
      "Un encuentro del Club de Lectura reunió a estudiantes alrededor de la creación literaria y la primera publicación de una autora UAM.",
    meta: "Club de Lectura · 2026",
    href: "https://www.uam.edu.ni/estudiante-de-psicologia-presenta-su-primera-obra-literaria-en-encuentro-del-club-de-lectura-uam/"
  },
  {
    title: "Biblioteca UAM incorpora ScienceDirect a sus recursos académicos",
    description:
      "La Universidad comunicó la incorporación de ScienceDirect y la ampliación de sus bases especializadas.",
    meta: "Recursos académicos · 2026",
    href: "https://es.linkedin.com/posts/universidad-americana-uam-_uam-activity-7429278077102284800-U8Z4"
  },
  {
    title:
      "Docentes y personal de UAM reciben capacitación sobre la Base de Datos Digitalia Hispánica",
    description:
      "Una jornada de formación para fortalecer la consulta de libros electrónicos y colecciones académicas.",
    meta: "Biblioteca UAM",
    href: "https://uam.edu.ni/docentes-y-personal-de-uam-reciben-capacitacion-sobre-la-base-de-datos-digitalia-hispanica/"
  },
  {
    title: "Club de Lectura UAM participa en presentación de concurso de poemas y ensayos",
    description:
      "Integrantes del Club de Lectura participaron en una actividad promovida por el Ministerio de la Juventud.",
    meta: "Comunidad",
    href: "https://uam.edu.ni/club-de-lectura-uam-participa-en-presentacion-del-concurso-de-poemas-y-ensayos-promovido-por-el-minjuve/"
  },
  {
    title: "UAM desarrolla taller virtual sobre el uso eficiente de bases de datos para docentes",
    description:
      "Biblioteca y Formación Docente acompañaron el uso de recursos académicos para la enseñanza.",
    meta: "Formación docente",
    href: "https://uam.edu.ni/uam-desarrolla-taller-virtual-sobre-el-uso-eficiente-de-bases-de-datos-para-docentes/"
  }
] as const;

export const verifiedFaqs = [
  {
    category: "Servicios",
    question: "¿Qué servicios ofrece la Biblioteca?",
    answer:
      "La Biblioteca ofrece consulta y préstamo de material, préstamo interbibliotecario, reserva de sala, equipos de apoyo, bases de datos, boletines, asesoría, capacitaciones, diseminación de información y acceso al repositorio institucional."
  },
  {
    category: "Préstamos",
    question: "¿Puedo consultar libros dentro de la sala?",
    answer:
      "Sí. Consultá primero el catálogo para identificar la ubicación del material. Si necesitás orientación, el personal de Biblioteca puede ayudarte a localizarlo."
  },
  {
    category: "Préstamos",
    question: "¿Cuánto dura un préstamo a domicilio?",
    answer:
      "El sitio oficial informa siete días para libros académicos y quince días para literatura, conforme al reglamento de Biblioteca. Confirmá las condiciones al retirar el material."
  },
  {
    category: "Préstamos",
    question: "¿Se puede renovar un libro?",
    answer:
      "La Biblioteca permite hasta dos renovaciones consecutivas del mismo material, siempre que cumplás las condiciones vigentes y gestionés la renovación en la fecha correspondiente."
  },
  {
    category: "Recursos digitales",
    question: "¿Puedo usar las bases de datos fuera del campus?",
    answer:
      "Sí. Las bases por suscripción ofrecen acceso remoto mediante la autenticación institucional indicada por la Biblioteca."
  },
  {
    category: "Donaciones",
    question: "¿Puedo donar libros?",
    answer:
      "Sí, después de una evaluación de estado, duplicados, temática y pertinencia académica. Contactá al equipo antes de llevar el material."
  }
] as const;

export const libraryHours = [
  "Lunes y martes · 7:00 a. m.–7:00 p. m.",
  "Miércoles a viernes · 7:00 a. m.–6:00 p. m.",
  "Sábado · 8:00 a. m.–12:00 p. m."
] as const;

export const serviceDetails = {
  "asesoria-bibliografica": {
    name: "Asesorías en línea",
    eyebrow: "Orientación bibliográfica",
    summary: "Recibí acompañamiento para buscar, evaluar y organizar información académica.",
    image: {
      src: "/images/uam-library/asesoria-bibliografica.jpg",
      alt: "Pieza oficial de asesorías en línea de la Biblioteca UAM",
      width: 772,
      height: 642,
      caption: "Servicio oficial de Biblioteca UAM"
    },
    body: "El equipo de Biblioteca brinda atención personalizada para orientar búsquedas y ayudarte a aprovechar los recursos de información disponibles.",
    highlights: [
      "Atención personalizada y orientación directa del personal de Biblioteca.",
      "Asesoría en tiempo real para resolver dudas desde cualquier lugar.",
      "Apoyo para usar bases de datos, gestores de referencias y herramientas académicas."
    ],
    actionLabel: "Solicitá una asesoría",
    actionUrl: trainingFormUrl,
    actionExternal: true
  },
  "formacion-de-usuarios": {
    name: "Capacitaciones y talleres",
    eyebrow: "Formación de usuarios",
    summary:
      "Fortalecé tus habilidades para usar bases académicas, Normas APA y gestores bibliográficos.",
    image: {
      src: "/images/uam-library/estudiantes-biblioteca.jpg",
      alt: "Estudiantes de la UAM trabajando juntos en la Biblioteca",
      width: 1248,
      height: 624,
      caption: "Aprendizaje acompañado"
    },
    body: "La Biblioteca ofrece capacitaciones presenciales y virtuales para que podás localizar, evaluar, citar y organizar información con mayor confianza.",
    highlights: [
      "Uso estratégico de bases de datos académicas.",
      "Aplicación de Normas APA en trabajos universitarios.",
      "Organización de fuentes con gestores bibliográficos."
    ],
    actionLabel: "Solicitá una capacitación",
    actionUrl: trainingFormUrl,
    actionExternal: true
  },
  "reserva-de-espacios": {
    name: "Reserva de sala Rubén Darío",
    eyebrow: "Espacios de estudio",
    summary: "Conocé el espacio y coordiná con Biblioteca una reserva sujeta a disponibilidad.",
    image: {
      src: "/images/uam-library/reserva-sala-ruben-dario.jpg",
      alt: "Pieza oficial de reserva de la sala Rubén Darío",
      width: 772,
      height: 642,
      caption: "Sala de Lectura Rubén Darío"
    },
    body: "La Sala Rubén Darío es uno de los espacios disponibles para la comunidad UAM. El equipo de Biblioteca confirma requisitos, horario y disponibilidad de cada solicitud.",
    steps: [
      "Registrá tus datos e indicá tipo de usuario, carrera y CIF.",
      "Durante tu permanencia, entregá bolsos y otras pertenencias en paquetería para su resguardo.",
      "Completá la solicitud presencial o enviala por correo con nombre, CIF, identificación, actividad, fecha y hora, al menos un día antes.",
      "Esperá la confirmación de aprobación enviada por Biblioteca al correo indicado."
    ],
    actionLabel: "Contactá a la Biblioteca",
    actionUrl: "/contacto",
    actionExternal: false
  }
} as const;

export const searchableDirectory = [
  ...librarySectionLinks,
  ...discoverySectionLinks,
  ...serviceSectionLinks,
  ...researchSectionLinks,
  { label: "Noticias", href: "/noticias" },
  { label: "Calendario de eventos", href: "/eventos" },
  { label: "Accesibilidad", href: "/accesibilidad" },
  ...subscriptionDatabases.map((database) => ({
    label: database.name,
    href: `/api/access/resources/${database.id}`,
    external: false
  })),
  ...openAccessAreas.map((area) => ({ label: area, href: "/busqueda", external: false }))
].filter(
  (item, index, items) => items.findIndex((candidate) => candidate.href === item.href) === index
);

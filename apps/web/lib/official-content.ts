import type { PageLink } from "@/components/page-shell";

export const officialLibraryUrl = "https://biblioteca.uam.edu.ni/";
export const officialAboutUrl = "https://biblioteca.uam.edu.ni/nosotros/";
export const openAccessUrl = "https://biblioteca.uam.edu.ni/busqueda/";
export const institutionalAccessUrl = "https://biblioteca.uam.edu.ni/intranet/";
export const catalogUrl = "https://biblioteca.uam.edu.ni:8000/cgi-bin/koha/opac-main.pl";
export const repositoryUrl = "https://acervo.uam.edu.ni/";
export const protectedRepositoryPath = "/api/access/repository";
export const journalsUrl = "https://portalderevistas.uam.edu.ni/";
export const trainingFormUrl =
  "https://forms.office.com/Pages/ResponsePage.aspx?id=Qeo4uIW0_0m7RHlo1GLpqd61Xx2yxOJFlt_83HVcOvRUOEpEVks4U0RDU0NPREpQQUlKUUNBRlFBRi4u&origin=QRCode";
export const suggestionsFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLSeTr5tzEUekH1RQGPfbFc5YYVNo7lyVsp_bkY5QffSsR9RURQ/viewform?usp=preview";
export const libraryRulesUrl =
  "https://biblioteca.uam.edu.ni/wp-content/uploads/2024/10/Reglamento-version-bolsillo.pdf";
export const libraryModelPdfUrl =
  "https://biblioteca.uam.edu.ni/wp-content/uploads/2024/10/Modelo-de-Biblioteca-01.pdf";
export const officialNewsArchiveUrl = "https://biblioteca.uam.edu.ni/category/noticias/";
export const officialCalendarUrl = `${officialLibraryUrl}#eael-event-calendar-4e8fbd8`;
export const roomNoticeUrl = `${officialLibraryUrl}wp-content/uploads/2024/10/Reserva-Sala-Ruben-Dario_770.4-x-642-.jpg`;
export const advisoryNoticeUrl = `${officialLibraryUrl}wp-content/uploads/2024/10/Asesorias-en-linea_770.4-x-642-px.jpg`;

export const librarySectionLinks: PageLink[] = [
  { label: "Sobre la Biblioteca", href: "/biblioteca" },
  { label: "Modelo y reglamento", href: "/modelo-y-reglamento" },
  { label: "Preguntas frecuentes", href: "/preguntas-frecuentes" },
  { label: "Contacto", href: "/contacto" }
];

export const discoverySectionLinks: PageLink[] = [
  { label: "Acceso abierto", href: "/busqueda" },
  { label: "Material bibliográfico", href: "/material-bibliografico" },
  { label: "BiblioUAM", href: "/bibliouam" },
  { label: "Boletines", href: "/boletines-y-estadisticas" }
];

export const researchSectionLinks: PageLink[] = [
  { label: "Catálogo bibliográfico UAM", href: catalogUrl, external: true },
  { label: "BiblioUAM", href: "/bibliouam" },
  { label: "Revistas UAM", href: journalsUrl, external: true },
  { label: "Buscar en el portal", href: "/buscar" }
];

export const communitySectionLinks: PageLink[] = [
  { label: "Noticias", href: "/noticias" },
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
      "Podés renovar un préstamo a domicilio hasta dos veces. Los libros de literatura admiten hasta tres renovaciones. La solicitud se presenta por un canal oficial a más tardar el día del vencimiento (artículo 20 del Reglamento de Biblioteca)."
  },
  {
    category: "Recursos digitales",
    question: "¿Puedo usar las bases de datos fuera del campus?",
    answer:
      "Las condiciones de acceso remoto dependen de la suscripción. Consultá con Biblioteca o ingresá al acceso por suscripción de su sitio institucional."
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

export const searchableDirectory: PageLink[] = [
  ...librarySectionLinks,
  ...discoverySectionLinks,
  { label: "Capacitaciones y talleres", href: "/capacitaciones-y-talleres" },
  { label: "Bases de datos por suscripción", href: "/#bases-de-datos" },
  ...researchSectionLinks,
  { label: "Noticias", href: "/noticias" },
  { label: "Calendario de eventos", href: "/eventos" },
  { label: "Accesibilidad", href: "/accesibilidad" },
  ...subscriptionDatabases.map((database) => ({
    label: database.name,
    href: `/api/access/resources/${database.id}`,
    external: false
  }))
].filter(
  (item, index, items) => items.findIndex((candidate) => candidate.href === item.href) === index
);

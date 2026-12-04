export type AssistantCard =
  | {
      type: "resource";
      title: string;
      subtitle: string;
      badge: string;
      href: string;
      external: boolean;
      externalHost?: string;
      requiresAuth?: boolean;
    }
  | {
      type: "status";
      isOpen: boolean;
      headline: string;
      detail: string;
      schedule: readonly string[];
      href: string;
      actionLabel: string;
    }
  | {
      type: "snippet";
      kind: "apa7" | "boolean_query" | "research_strategy";
      label: string;
      code: string;
      tryUrl?: string;
      tryLabel?: string;
    };

export type LibraryLiveStatus = {
  isOpen: boolean;
  headline: string;
  detail: string;
  currentTimeManagua: string;
  schedule: readonly string[];
};

export type VerifiedDatabaseEntry = {
  id: string;
  name: string;
  area: string;
  accessType: "open" | "subscription";
  description: string;
  href: string;
  external: boolean;
  externalHost?: string;
  requiresAuth?: boolean;
  keywords: readonly string[];
};

export const LIBRARY_SCHEDULE = [
  "Lunes y martes · 7:00 a. m.–7:00 p. m.",
  "Miércoles a viernes · 7:00 a. m.–6:00 p. m.",
  "Sábado · 8:00 a. m.–12:00 p. m.",
  "Domingo · Cerrado"
] as const;

export const LIBRARY_CONTACT = {
  name: "Biblioteca Universitaria Pablo Antonio Cuadra (UAM)",
  address: "Costado noroeste de Camino de Oriente, Managua, Nicaragua",
  phone: "+(505) 2278-3800",
  officialSite: "https://biblioteca.uam.edu.ni/",
  kohaCatalogUrl: "https://biblioteca.uam.edu.ni:8000/cgi-bin/koha/opac-main.pl",
  kohaSearchBaseUrl: "https://biblioteca.uam.edu.ni:8000/cgi-bin/koha/opac-search.pl?q=",
  repositoryUrl: "https://acervo.uam.edu.ni/",
  journalsUrl: "https://portalderevistas.uam.edu.ni/",
  trainingFormUrl:
    "https://forms.office.com/Pages/ResponsePage.aspx?id=Qeo4uIW0_0m7RHlo1GLpqd61Xx2yxOJFlt_83HVcOvRUOEpEVks4U0RDU0NPREpQQUlKUUNBRlFBRi4u&origin=QRCode",
  suggestionsFormUrl:
    "https://docs.google.com/forms/d/e/1FAIpQLSeTr5tzEUekH1RQGPfbFc5YYVNo7lyVsp_bkY5QffSsR9RURQ/viewform?usp=preview",
  roomNoticeUrl:
    "https://biblioteca.uam.edu.ni/wp-content/uploads/2024/10/Reserva-Sala-Ruben-Dario_770.4-x-642-.jpg",
  advisoryNoticeUrl:
    "https://biblioteca.uam.edu.ni/wp-content/uploads/2024/10/Asesorias-en-linea_770.4-x-642-px.jpg",
  readingClubWhatsappUrl: "https://chat.whatsapp.com/GGBmOQa4L1wG5o3YRGDf65",
  zoteroUrl: "https://www.zotero.org/",
  mendeleyUrl: "https://www.mendeley.com/reference-management/mendeley-cite"
} as const;

export const VERIFIED_DATABASES: readonly VerifiedDatabaseEntry[] = [
  // 6 bases por suscripción (acceso institucional vía OIDC)
  {
    id: "vlex",
    name: "vLex",
    area: "Administración de Empresas y Derecho",
    accessType: "subscription",
    description:
      "Información jurídica, legislación, normativa y jurisprudencia para consulta académica.",
    href: "/api/access/resources/vlex",
    external: false,
    requiresAuth: true,
    keywords: ["derecho", "leyes", "juridico", "jurisprudencia", "normativa", "abogacia", "legal"]
  },
  {
    id: "digitalia",
    name: "Digitalia Hispánica",
    area: "Multidisciplinaria · Libros y revistas en español",
    accessType: "subscription",
    description:
      "Colecciones académicas de libros y revistas en español para lectura e investigación.",
    href: "/api/access/resources/digitalia",
    external: false,
    requiresAuth: true,
    keywords: [
      "espanol",
      "libros",
      "revistas",
      "humanidades",
      "ciencias sociales",
      "multidisciplinaria",
      "derecho",
      "administracion"
    ]
  },
  {
    id: "elibro",
    name: "eLibro",
    area: "Multidisciplinaria · Biblioteca digital",
    accessType: "subscription",
    description: "Libros académicos, manuales y textos universitarios en español por suscripción.",
    href: "/api/access/resources/elibro",
    external: false,
    requiresAuth: true,
    keywords: [
      "libros",
      "textos",
      "manuales",
      "multidisciplinaria",
      "ingenieria",
      "administracion",
      "economia",
      "psicologia",
      "arquitectura"
    ]
  },
  {
    id: "ebscohost",
    name: "EBSCOhost",
    area: "Multidisciplinaria · Investigación académica",
    accessType: "subscription",
    description:
      "Artículos científicos, revistas arbitradas y bases especializadas para investigación.",
    href: "/api/access/resources/ebscohost",
    external: false,
    requiresAuth: true,
    keywords: [
      "articulos",
      "revistas",
      "investigacion",
      "papers",
      "revision por pares",
      "multidisciplinaria",
      "negocios",
      "ingenieria",
      "salud"
    ]
  },
  {
    id: "ebooks-7-24",
    name: "eBooks 7/24",
    area: "Multidisciplinaria · Libros electrónicos",
    accessType: "subscription",
    description:
      "Libros electrónicos de editoriales académicas en español para estudio y docencia.",
    href: "/api/access/resources/ebooks-7-24",
    external: false,
    requiresAuth: true,
    keywords: [
      "libros",
      "ebooks",
      "ingenieria",
      "economia",
      "contabilidad",
      "administracion",
      "matematica",
      "medicina"
    ]
  },
  {
    id: "accessmedicina",
    name: "AccessMedicina",
    area: "Salud y Bienestar · Medicina",
    accessType: "subscription",
    description:
      "Libros médicos de referencia (Harrison y más), casos clínicos y recursos de ciencias de la salud.",
    href: "/api/access/resources/accessmedicina",
    external: false,
    requiresAuth: true,
    keywords: [
      "medicina",
      "salud",
      "clinica",
      "odontologia",
      "anatomia",
      "farmacologia",
      "enfermeria",
      "harrison"
    ]
  },

  // 41 bases en acceso abierto verificadas de biblioteca.uam.edu.ni/busqueda/
  // 1. Educación e Investigación
  {
    id: "scielo",
    name: "SciELO",
    area: "Educación e Investigación",
    accessType: "open",
    description:
      "Biblioteca científica electrónica en línea con revistas arbitradas de Iberoamérica y el Caribe.",
    href: "https://www.scielo.org/",
    external: true,
    externalHost: "scielo.org",
    keywords: [
      "articulos",
      "latinoamerica",
      "espanol",
      "investigacion",
      "educacion",
      "salud",
      "derecho",
      "ciencias sociales"
    ]
  },
  {
    id: "eric",
    name: "ERIC",
    area: "Educación e Investigación",
    accessType: "open",
    description:
      "Base bibliográfica especializada en educación, pedagogía, currículo e investigación educativa.",
    href: "https://eric.ed.gov/?q=Curriculum&pr=on&ft=on",
    external: true,
    externalHost: "eric.ed.gov",
    keywords: ["educacion", "pedagogia", "curriculo", "docencia", "aprendizaje"]
  },
  {
    id: "openalex",
    name: "OpenAlex",
    area: "Educación e Investigación",
    accessType: "open",
    description:
      "Catálogo abierto global de artículos científicos, autores, instituciones y citas.",
    href: "https://openalex.org/",
    external: true,
    externalHost: "openalex.org",
    keywords: ["investigacion", "articulos", "citas", "multidisciplinaria", "ciencia", "tesis"]
  },
  {
    id: "latindex",
    name: "Latindex",
    area: "Educación e Investigación",
    accessType: "open",
    description:
      "Sistema regional de información en línea para revistas científicas de América Latina y el Caribe.",
    href: "https://www.latindex.org/latindex/",
    external: true,
    externalHost: "latindex.org",
    keywords: ["revistas", "latinoamerica", "espanol", "investigacion", "publicaciones"]
  },
  {
    id: "base-search",
    name: "BASE (Bielefeld Academic Search Engine)",
    area: "Educación e Investigación",
    accessType: "open",
    description:
      "Motor de búsqueda académico de recursos web y repositorios institucionales abiertos.",
    href: "https://www.base-search.net/about/en/index.php",
    external: true,
    externalHost: "base-search.net",
    keywords: ["repositorios", "tesis", "articulos", "investigacion", "buscador academico"]
  },
  {
    id: "oapen-edu",
    name: "OAPEN",
    area: "Educación e Investigación",
    accessType: "open",
    description:
      "Biblioteca en línea de libros académicos con revisión por pares en acceso abierto.",
    href: "https://oapen.org/",
    external: true,
    externalHost: "oapen.org",
    keywords: ["libros", "monografias", "humanidades", "ciencias sociales", "educacion"]
  },
  {
    id: "oad",
    name: "Open Access Directory",
    area: "Educación e Investigación",
    accessType: "open",
    description: "Directorio de referencia y listas curadas sobre el movimiento de acceso abierto.",
    href: "https://oad.simmons.edu/oadwiki/Main_Page",
    external: true,
    externalHost: "oad.simmons.edu",
    keywords: ["acceso abierto", "directorio", "investigacion", "bibliotecologia"]
  },
  {
    id: "redalyc-edu",
    name: "Redalyc",
    area: "Educación e Investigación",
    accessType: "open",
    description:
      "Red de revistas científicas de acceso abierto de América Latina, el Caribe, España y Portugal.",
    href: "https://www.redalyc.org/",
    external: true,
    externalHost: "redalyc.org",
    keywords: [
      "revistas",
      "espanol",
      "latinoamerica",
      "ciencias sociales",
      "educacion",
      "economia",
      "derecho"
    ]
  },
  {
    id: "consensus",
    name: "Consensus",
    area: "Educación e Investigación",
    accessType: "open",
    description:
      "Buscador científico asistido para explorar evidencia en artículos revisados por pares.",
    href: "https://consensus.app/",
    external: true,
    externalHost: "consensus.app",
    keywords: [
      "evidencia",
      "ia",
      "inteligencia artificial",
      "articulos",
      "investigacion",
      "salud",
      "ciencia"
    ]
  },

  // 2. Artes Sociales, Periodismo e Información
  {
    id: "openstax",
    name: "OpenStax",
    area: "Artes Sociales, Periodismo e Información",
    accessType: "open",
    description:
      "Libros de texto universitarios abiertos y revisados por pares en diversas disciplinas.",
    href: "https://openstax.org/",
    external: true,
    externalHost: "openstax.org",
    keywords: [
      "libros de texto",
      "economia",
      "sociologia",
      "psicologia",
      "fisica",
      "matematica",
      "estadistica"
    ]
  },
  {
    id: "pixabay",
    name: "Pixabay",
    area: "Artes Sociales, Periodismo e Información",
    accessType: "open",
    description:
      "Banco de imágenes, ilustraciones y recursos multimedia libres para proyectos académicos y diseño.",
    href: "https://pixabay.com/es/",
    external: true,
    externalHost: "pixabay.com",
    keywords: [
      "imagenes",
      "diseno",
      "comunicacion",
      "periodismo",
      "marketing",
      "ilustraciones",
      "multimedia"
    ]
  },
  {
    id: "kimuk",
    name: "Kímuk CONARE",
    area: "Artes Sociales, Periodismo e Información",
    accessType: "open",
    description:
      "Repositorio nacional de producción académica y tesis de universidades públicas de Costa Rica.",
    href: "https://kimuk.conare.ac.cr/",
    external: true,
    externalHost: "kimuk.conare.ac.cr",
    keywords: [
      "centroamerica",
      "tesis",
      "repositorio",
      "comunicacion",
      "ciencias sociales",
      "artes"
    ]
  },
  {
    id: "quiroga",
    name: "Revista Quiroga",
    area: "Artes Sociales, Periodismo e Información",
    accessType: "open",
    description: "Revista especializada en patrimonio iberoamericano, arte e historia.",
    href: "https://revistaseug.ugr.es/index.php/quiroga/es",
    external: true,
    externalHost: "revistaseug.ugr.es",
    keywords: ["arte", "patrimonio", "historia", "arquitectura", "iberoamerica", "cultura"]
  },
  {
    id: "devenir",
    name: "Revista Devenir",
    area: "Artes Sociales, Periodismo e Información",
    accessType: "open",
    description:
      "Revista académica de estudios sobre patrimonio edificado, arquitectura y urbanismo.",
    href: "https://revistas.uni.edu.pe/index.php/devenir",
    external: true,
    externalHost: "revistas.uni.edu.pe",
    keywords: ["arquitectura", "patrimonio", "urbanismo", "diseno", "arte"]
  },

  // 3. Tecnología de la Información y la Comunicación
  {
    id: "doaj",
    name: "DOAJ",
    area: "Tecnología de la Información y la Comunicación",
    accessType: "open",
    description: "Directorio global de revistas científicas de acceso abierto revisadas por pares.",
    href: "https://doaj.org/",
    external: true,
    externalHost: "doaj.org",
    keywords: ["revistas", "tic", "tecnologia", "sistemas", "multidisciplinaria", "articulos"]
  },
  {
    id: "arxiv",
    name: "arXiv",
    area: "Tecnología de la Información y la Comunicación",
    accessType: "open",
    description:
      "Repositorio abierto de preprints en ciencias de la computación, IA, física y matemáticas.",
    href: "https://arxiv.org/",
    external: true,
    externalHost: "arxiv.org",
    keywords: [
      "computacion",
      "sistemas",
      "ia",
      "inteligencia artificial",
      "software",
      "fisica",
      "matematicas",
      "ingenieria"
    ]
  },
  {
    id: "springeropen",
    name: "SpringerOpen",
    area: "Tecnología de la Información y la Comunicación",
    accessType: "open",
    description:
      "Revistas y libros en acceso abierto de Springer en ciencia, tecnología, ingeniería y medicina.",
    href: "https://www.springeropen.com/",
    external: true,
    externalHost: "springeropen.com",
    keywords: ["tecnologia", "ingenieria", "ciencia", "computacion", "medicina", "articulos"]
  },
  {
    id: "openlibra",
    name: "OpenLibra",
    area: "Tecnología de la Información y la Comunicación",
    accessType: "open",
    description:
      "Biblioteca libre de libros técnicos en español sobre programación, diseño y tecnología.",
    href: "https://openlibra.com/es/",
    external: true,
    externalHost: "openlibra.com",
    keywords: ["programacion", "software", "sistemas", "espanol", "diseno", "libros", "tic"]
  },
  {
    id: "jstor",
    name: "JSTOR",
    area: "Tecnología de la Información y la Comunicación",
    accessType: "open",
    description:
      "Archivo digital de revistas académicas, libros y colecciones con contenido abierto disponible.",
    href: "https://www.jstor.org/",
    external: true,
    externalHost: "jstor.org",
    keywords: ["humanidades", "ciencias sociales", "historia", "economia", "revistas", "libros"]
  },
  {
    id: "open-textbook-library",
    name: "Open Textbook Library",
    area: "Tecnología de la Información y la Comunicación",
    accessType: "open",
    description:
      "Catálogo de libros de texto universitarios gratuitos de la Universidad de Minnesota.",
    href: "https://open.umn.edu/opentextbooks/",
    external: true,
    externalHost: "open.umn.edu",
    keywords: ["libros", "textos", "computacion", "negocios", "ingenieria", "derecho", "educacion"]
  },

  // 4. Ingeniería, Industria y Construcción
  {
    id: "national-academies-press",
    name: "National Academies Press",
    area: "Ingeniería, Industria y Construcción",
    accessType: "open",
    description:
      "Informes y libros descargables en PDF de las Academias Nacionales de Ciencia, Ingeniería y Medicina.",
    href: "https://nap.nationalacademies.org/",
    external: true,
    externalHost: "nap.nationalacademies.org",
    keywords: [
      "ingenieria",
      "ciencia",
      "industria",
      "infraestructura",
      "energia",
      "medio ambiente",
      "medicina"
    ]
  },
  {
    id: "intechopen",
    name: "IntechOpen",
    area: "Ingeniería, Industria y Construcción",
    accessType: "open",
    description:
      "Editorial de libros y capítulos científicos en acceso abierto en ingeniería, tecnología y salud.",
    href: "https://www.intechopen.com/",
    external: true,
    externalHost: "intechopen.com",
    keywords: ["ingenieria", "industrial", "construccion", "electronica", "tecnologia", "libros"]
  },
  {
    id: "doab",
    name: "DOAB (Directory of Open Access Books)",
    area: "Ingeniería, Industria y Construcción",
    accessType: "open",
    description:
      "Directorio de libros académicos arbitrados en acceso abierto de editoriales universitarias.",
    href: "https://www.doabooks.org/",
    external: true,
    externalHost: "doabooks.org",
    keywords: ["libros", "ingenieria", "arquitectura", "ciencias", "monografias"]
  },
  {
    id: "arqarqt",
    name: "Arqueología de la Arquitectura",
    area: "Ingeniería, Industria y Construcción",
    accessType: "open",
    description:
      "Revista científica del CSIC dedicada al estudio histórico y constructivo de la arquitectura.",
    href: "https://arqarqt.revistas.csic.es/index.php/arqarqt",
    external: true,
    externalHost: "arqarqt.revistas.csic.es",
    keywords: ["arquitectura", "construccion", "patrimonio", "edificacion", "urbanismo"]
  },

  // 5. Administración de Empresas y Derecho
  {
    id: "hathitrust",
    name: "HathiTrust",
    area: "Administración de Empresas y Derecho",
    accessType: "open",
    description:
      "Biblioteca digital colaborativa de universidades con millones de obras de dominio público.",
    href: "https://www.hathitrust.org/",
    external: true,
    externalHost: "hathitrust.org",
    keywords: ["derecho", "administracion", "economia", "historia", "libros", "empresas"]
  },
  {
    id: "hapi",
    name: "HAPI (UCLA)",
    area: "Administración de Empresas y Derecho",
    accessType: "open",
    description:
      "Índice de publicaciones periódicas hispanoamericanas sobre política, economía, derecho y sociedad.",
    href: "https://hapi.ucla.edu/about",
    external: true,
    externalHost: "hapi.ucla.edu",
    keywords: [
      "latinoamerica",
      "derecho",
      "economia",
      "politica",
      "relaciones internacionales",
      "administracion"
    ]
  },
  {
    id: "ingentaconnect",
    name: "Ingenta Connect",
    area: "Administración de Empresas y Derecho",
    accessType: "open",
    description:
      "Portal de resúmenes y artículos académicos en negocios, derecho y ciencias aplicadas.",
    href: "https://www.ingentaconnect.com/",
    external: true,
    externalHost: "ingentaconnect.com",
    keywords: ["empresas", "administracion", "negocios", "derecho", "marketing", "finanzas"]
  },
  {
    id: "cervantesvirtual",
    name: "Biblioteca Virtual Miguel de Cervantes",
    area: "Administración de Empresas y Derecho",
    accessType: "open",
    description:
      "Fondo bibliográfico hispánico de literatura, historia, derecho y pensamiento iberoamericano.",
    href: "https://www.cervantesvirtual.com/",
    external: true,
    externalHost: "cervantesvirtual.com",
    keywords: ["literatura", "historia", "derecho", "espanol", "humanidades", "clasicos"]
  },

  // 6. Ciencias Naturales, Matemáticas y Estadística
  {
    id: "sciencedirect",
    name: "ScienceDirect",
    area: "Ciencias Naturales, Matemáticas y Estadística",
    accessType: "open",
    description:
      "Plataforma científica con amplia sección de artículos y revistas en acceso abierto.",
    href: "https://www.sciencedirect.com/",
    external: true,
    externalHost: "sciencedirect.com",
    keywords: [
      "ciencia",
      "matematicas",
      "estadistica",
      "biologia",
      "quimica",
      "ingenieria",
      "medicina"
    ]
  },
  {
    id: "cochrane-library",
    name: "Cochrane Library",
    area: "Ciencias Naturales, Matemáticas y Estadística",
    accessType: "open",
    description:
      "Revisiones sistemáticas y evidencia científica de alta calidad en salud y metodología.",
    href: "https://www.cochranelibrary.com/es/",
    external: true,
    externalHost: "cochranelibrary.com",
    keywords: [
      "revisiones sistematicas",
      "estadistica",
      "medicina",
      "salud",
      "evidencia",
      "odontologia"
    ]
  },

  // 7. Agricultura, Silvicultura, Pesca y Veterinaria
  {
    id: "agris",
    name: "AGRIS (FAO)",
    area: "Agricultura, Silvicultura, Pesca y Veterinaria",
    accessType: "open",
    description:
      "Base bibliográfica internacional de la FAO sobre ciencia agrícola, alimentación y sostenibilidad.",
    href: "https://agris.fao.org/es",
    external: true,
    externalHost: "agris.fao.org",
    keywords: [
      "agricultura",
      "veterinaria",
      "agroindustria",
      "sostenibilidad",
      "alimentos",
      "fao",
      "ambiente"
    ]
  },

  // 8. Salud y Bienestar
  {
    id: "bvsalud",
    name: "Biblioteca Virtual en Salud (BVS)",
    area: "Salud y Bienestar",
    accessType: "open",
    description:
      "Red regional OPS/OMS con acceso a LILACS, Medline y literatura científica en salud en español.",
    href: "https://bvsalud.org/es/",
    external: true,
    externalHost: "bvsalud.org",
    keywords: [
      "salud",
      "medicina",
      "odontologia",
      "lilacs",
      "ops",
      "oms",
      "enfermeria",
      "psicologia",
      "clinica"
    ]
  },
  {
    id: "medlineplus",
    name: "MedlinePlus",
    area: "Salud y Bienestar",
    accessType: "open",
    description:
      "Enciclopedia y guía confiable de la Biblioteca Nacional de Medicina de EE. UU. en español.",
    href: "https://medlineplus.gov/spanish/",
    external: true,
    externalHost: "medlineplus.gov",
    keywords: ["salud", "medicina", "enfermedades", "farmacos", "odontologia", "nutricion"]
  },
  {
    id: "infomed",
    name: "Infomed",
    area: "Salud y Bienestar",
    accessType: "open",
    description:
      "Red telemática de salud con revistas médicas, libros y recursos clínicos en español.",
    href: "https://www.sld.cu/",
    external: true,
    externalHost: "sld.cu",
    keywords: ["medicina", "salud", "odontologia", "espanol", "clinica", "revistas medicas"]
  },
  {
    id: "elsevier",
    name: "Elsevier (acceso abierto)",
    area: "Salud y Bienestar",
    accessType: "open",
    description:
      "Portal editorial con colecciones y revistas científicas abiertas en ciencias de la salud y ciencia.",
    href: "https://www.elsevier.com/",
    external: true,
    externalHost: "elsevier.com",
    keywords: ["medicina", "salud", "odontologia", "ciencia", "investigacion", "revistas"]
  },
  {
    id: "medigraphic",
    name: "Medigraphic",
    area: "Salud y Bienestar",
    accessType: "open",
    description:
      "Índice de revistas médicas, odontológicas y de ciencias de la salud de Latinoamérica.",
    href: "https://www.medigraphic.com/newMedi/",
    external: true,
    externalHost: "medigraphic.com",
    keywords: ["medicina", "odontologia", "salud", "espanol", "latinoamerica", "casos clinicos"]
  },
  {
    id: "scicentral",
    name: "SciCentral",
    area: "Salud y Bienestar",
    accessType: "open",
    description:
      "Portal curado de noticias y avances científicos en biociencias, salud y tecnología.",
    href: "https://www.scicentral.com/",
    external: true,
    externalHost: "scicentral.com",
    keywords: ["ciencia", "salud", "biociencias", "tecnologia", "avances"]
  },

  // 9. Servicios
  {
    id: "oapen-servicios",
    name: "OAPEN (Servicios)",
    area: "Servicios",
    accessType: "open",
    description: "Plataforma de libros académicos abiertos y servicios de consulta bibliográfica.",
    href: "https://www.oapen.org/home",
    external: true,
    externalHost: "oapen.org",
    keywords: ["servicios", "libros", "consulta", "abierto"]
  },
  {
    id: "redalyc-servicios",
    name: "Redalyc (Servicios)",
    area: "Servicios",
    accessType: "open",
    description:
      "Servicios de consulta, exportación de citas y revistas científicas iberoamericanas.",
    href: "https://www.redalyc.org/home.oa",
    external: true,
    externalHost: "redalyc.org",
    keywords: ["servicios", "citas", "revistas", "espanol"]
  },
  {
    id: "semantic-scholar",
    name: "Semantic Scholar",
    area: "Servicios",
    accessType: "open",
    description:
      "Buscador académico impulsado por IA para descubrir artículos, citas y resúmenes científicos.",
    href: "https://www.semanticscholar.org/",
    external: true,
    externalHost: "semanticscholar.org",
    keywords: [
      "ia",
      "articulos",
      "citas",
      "servicios",
      "investigacion",
      "computacion",
      "medicina",
      "ingenieria"
    ]
  },
  {
    id: "worldwidescience",
    name: "WorldWideScience",
    area: "Servicios",
    accessType: "open",
    description:
      "Portal federado que busca simultáneamente en bases científicas nacionales e internacionales.",
    href: "https://worldwidescience.org/",
    external: true,
    externalHost: "worldwidescience.org",
    keywords: ["ciencia", "multidisciplinaria", "servicios", "internacional", "investigacion"]
  }
] as const;

export const VERIFIED_OFFICIAL_NEWS = [
  {
    title:
      "Docentes y personal de UAM reciben capacitación sobre la Base de Datos Digitalia Hispánica",
    summary:
      "Formación institucional para el uso académico de libros y revistas electrónicas en Digitalia Hispánica.",
    href: "https://uam.edu.ni/docentes-y-personal-de-uam-reciben-capacitacion-sobre-la-base-de-datos-digitalia-hispanica/",
    host: "uam.edu.ni"
  },
  {
    title:
      "Club de Lectura UAM participa en presentación del concurso de Poemas y Ensayos promovido por MINJUVE",
    summary:
      "Participación estudiantil del Club de Lectura UAM en iniciativas literarias y culturales.",
    href: "https://uam.edu.ni/club-de-lectura-uam-participa-en-presentacion-del-concurso-de-poemas-y-ensayos-promovido-por-el-minjuve/",
    host: "uam.edu.ni"
  },
  {
    title: "UAM desarrolla taller virtual sobre el uso eficiente de bases de datos para docentes",
    summary:
      "Taller orientado a optimizar búsquedas académicas en las bases científicas de Biblioteca UAM.",
    href: "https://uam.edu.ni/uam-desarrolla-taller-virtual-sobre-el-uso-eficiente-de-bases-de-datos-para-docentes/",
    host: "uam.edu.ni"
  },
  {
    title: "Fundador del Club de Lectura UAM publica su primer libro",
    summary: "Publicación literaria impulsada desde la comunidad del Club de Lectura UAM.",
    href: "https://uam.edu.ni/fundador-del-club-de-lectura-uam-publica-su-primer-libro/",
    host: "uam.edu.ni"
  },
  {
    title: "UAM refuerza el dominio de Normas APA en sus estudiantes",
    summary:
      "Capacitación institucional de Biblioteca UAM para fortalecer el citado y referencias en Normas APA.",
    href: "https://uam.edu.ni/uam-refuerza-el-dominio-de-normas-apa-en-sus-estudiantes/",
    host: "uam.edu.ni"
  }
] as const;

const SPANISH_STOP_WORDS = new Set([
  "de",
  "del",
  "la",
  "las",
  "el",
  "los",
  "un",
  "una",
  "unos",
  "unas",
  "en",
  "con",
  "por",
  "para",
  "sobre",
  "como",
  "que",
  "cual",
  "cuales",
  "donde",
  "cuando",
  "hay",
  "tiene",
  "tienen",
  "quiero",
  "busco",
  "necesito",
  "tesis",
  "libros",
  "articulos",
  "investigacion",
  "tema",
  "carrera",
  "facultad",
  "uam",
  "biblioteca"
]);

const CAREER_SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  odontologia: ["salud", "medicina", "clinica", "medigraphic", "bvsalud"],
  medico: ["medicina", "salud", "clinica", "accessmedicina"],
  enfermeria: ["salud", "medicina", "bvsalud", "cochrane"],
  psicologia: ["salud", "ciencias sociales", "redalyc", "scielo", "ebscohost"],
  abogacia: ["derecho", "juridico", "vlex", "leyes"],
  leyes: ["derecho", "juridico", "vlex", "normativa"],
  internacionales: ["relaciones internacionales", "politica", "hapi", "derecho", "economia"],
  diplomacia: ["relaciones internacionales", "politica", "hapi", "derecho"],
  marketing: ["administracion", "empresas", "negocios", "comunicacion", "ebscohost"],
  mercadotecnia: ["administracion", "empresas", "negocios", "ebscohost"],
  finanzas: ["administracion", "economia", "empresas", "ebscohost", "elibro"],
  contabilidad: ["administracion", "economia", "empresas", "ebooks", "elibro"],
  economia: ["administracion", "empresas", "hapi", "redalyc", "ebscohost"],
  software: ["computacion", "sistemas", "programacion", "arxiv", "doaj", "openlibra"],
  sistemas: ["computacion", "software", "tic", "tecnologia", "arxiv", "springeropen"],
  ciberseguridad: ["computacion", "sistemas", "tic", "tecnologia", "arxiv", "doaj"],
  industrial: ["ingenieria", "industria", "intechopen", "national academies", "elibro"],
  civil: ["ingenieria", "construccion", "arquitectura", "intechopen"],
  arquitectura: ["construccion", "urbanismo", "diseno", "devenir", "arqarqt", "quiroga"],
  diseno: ["arte", "comunicacion", "arquitectura", "pixabay", "openlibra"],
  comunicacion: ["periodismo", "artes", "ciencias sociales", "redalyc", "scielo"],
  periodismo: ["comunicacion", "artes", "ciencias sociales", "scielo"],
  agro: ["agricultura", "agris", "veterinaria", "sostenibilidad"]
};

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-NI");
}

export function extractSearchTerms(query: string): string[] {
  const rawTokens = normalizeText(query)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 3 && !SPANISH_STOP_WORDS.has(token));
  return Array.from(new Set(rawTokens)).slice(0, 6);
}

export function getLibraryLiveStatus(now = new Date()): LibraryLiveStatus {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Managua",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const parts = formatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  const totalMinutes = hour * 60 + minute;

  const displayTime = new Intl.DateTimeFormat("es-NI", {
    timeZone: "America/Managua",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(now);

  let openMinutes = -1;
  let closeMinutes = -1;
  let closeLabel = "";
  let dayRangeLabel = "";

  if (weekday === "Mon" || weekday === "Tue") {
    openMinutes = 7 * 60;
    closeMinutes = 19 * 60;
    closeLabel = "7:00 p. m.";
    dayRangeLabel = "lunes y martes";
  } else if (weekday === "Wed" || weekday === "Thu" || weekday === "Fri") {
    openMinutes = 7 * 60;
    closeMinutes = 18 * 60;
    closeLabel = "6:00 p. m.";
    dayRangeLabel = "miércoles a viernes";
  } else if (weekday === "Sat") {
    openMinutes = 8 * 60;
    closeMinutes = 12 * 60;
    closeLabel = "12:00 p. m.";
    dayRangeLabel = "sábado";
  }

  const isOpen = openMinutes >= 0 && totalMinutes >= openMinutes && totalMinutes < closeMinutes;

  if (isOpen) {
    return {
      isOpen: true,
      headline: `Abierta ahora · hasta las ${closeLabel}`,
      detail: `Hora local de Managua: ${displayTime}. Horario de ${dayRangeLabel}.`,
      currentTimeManagua: displayTime,
      schedule: LIBRARY_SCHEDULE
    };
  }

  if (weekday === "Sun") {
    return {
      isOpen: false,
      headline: "Cerrada hoy (domingo)",
      detail: `Hora local de Managua: ${displayTime}. Reabre el lunes a las 7:00 a. m. Los recursos digitales están disponibles 24/7.`,
      currentTimeManagua: displayTime,
      schedule: LIBRARY_SCHEDULE
    };
  }

  const nextNote =
    totalMinutes < openMinutes
      ? `Abre hoy a las ${weekday === "Sat" ? "8:00 a. m." : "7:00 a. m."}.`
      : weekday === "Sat"
        ? "Reabre el lunes a las 7:00 a. m."
        : "Reabre mañana en su horario habitual.";

  return {
    isOpen: false,
    headline: "Cerrada en este momento",
    detail: `Hora local de Managua: ${displayTime}. ${nextNote} Los recursos digitales siguen disponibles 24/7.`,
    currentTimeManagua: displayTime,
    schedule: LIBRARY_SCHEDULE
  };
}

export function matchDatabases(
  query: string,
  accessType: "all" | "open" | "subscription" = "all",
  limit = 6
): VerifiedDatabaseEntry[] {
  const baseTokens = normalizeText(query)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);

  const expandedTokens = new Set<string>(baseTokens);
  for (const token of baseTokens) {
    for (const [stem, synonyms] of Object.entries(CAREER_SYNONYMS)) {
      if (token.includes(stem) || stem.includes(token)) {
        for (const syn of synonyms) {
          expandedTokens.add(normalizeText(syn));
        }
      }
    }
  }
  const tokens = Array.from(expandedTokens);

  const pool = VERIFIED_DATABASES.filter((entry) =>
    accessType === "all" ? true : entry.accessType === accessType
  );

  if (!tokens.length) {
    return pool.slice(0, limit);
  }

  const scored = pool
    .map((entry) => {
      const haystack = normalizeText(
        `${entry.name} ${entry.area} ${entry.description} ${entry.keywords.join(" ")}`
      );
      let score = 0;
      for (const token of tokens) {
        const isDirect = baseTokens.includes(token);
        const weight = isDirect ? 1 : 0.65;
        if (normalizeText(entry.name).includes(token)) score += 6 * weight;
        if (normalizeText(entry.area).includes(token)) score += 4 * weight;
        if (entry.keywords.some((kw) => normalizeText(kw).includes(token))) score += 3.5 * weight;
        if (haystack.includes(token)) score += 1 * weight;
      }
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const uniqueByName = new Set<string>();
  const results: VerifiedDatabaseEntry[] = [];
  for (const item of scored) {
    const key = normalizeText(item.entry.name.replace(/\s*\(Servicios\)$/i, ""));
    if (uniqueByName.has(key)) continue;
    uniqueByName.add(key);
    results.push(item.entry);
    if (results.length >= limit) break;
  }
  return results;
}

export function getServiceGuidance(topic: string): {
  summary: string;
  cards: AssistantCard[];
} {
  const norm = normalizeText(topic);
  const live = getLibraryLiveStatus();

  if (
    norm.includes("horar") ||
    norm.includes("abiert") ||
    norm.includes("cerrad") ||
    norm.includes("hora")
  ) {
    return {
      summary: `${live.headline}. ${live.detail} Horario completo: Lunes y martes 7:00 a. m.–7:00 p. m.; miércoles a viernes 7:00 a. m.–6:00 p. m.; sábado 8:00 a. m.–12:00 p. m.; domingo cerrado. Ubicación: ${LIBRARY_CONTACT.address}. PBX: ${LIBRARY_CONTACT.phone}.`,
      cards: [
        {
          type: "status",
          isOpen: live.isOpen,
          headline: live.headline,
          detail: live.detail,
          schedule: live.schedule,
          href: "/contacto",
          actionLabel: "Ver ubicación y contacto"
        }
      ]
    };
  }

  if (
    norm.includes("prestam") ||
    norm.includes("renov") ||
    norm.includes("reglament") ||
    norm.includes("modelo") ||
    norm.includes("multa")
  ) {
    return {
      summary:
        "Según la información oficial y el artículo 20 del Reglamento de Biblioteca: el préstamo a domicilio es de 7 días para libros académicos (hasta 2 renovaciones) y 15 días para literatura (hasta 3 renovaciones). La renovación se solicita por un canal oficial a más tardar el día del vencimiento. Este portal no tramita préstamos, devoluciones ni multas en Koha directamente.",
      cards: [
        {
          type: "resource",
          title: "Modelo y Reglamento de Biblioteca",
          subtitle: "Consulta y vista previa de los documentos normativos oficiales.",
          badge: "Normativa oficial",
          href: "/modelo-y-reglamento",
          external: false
        },
        {
          type: "resource",
          title: "Preguntas frecuentes",
          subtitle: "Condiciones de préstamos, renovaciones, consulta en sala y donaciones.",
          badge: "Guía rápida",
          href: "/preguntas-frecuentes",
          external: false
        }
      ]
    };
  }

  if (norm.includes("sala") || norm.includes("ruben") || norm.includes("reserv")) {
    return {
      summary:
        "La reserva de la Sala Rubén Darío se coordina directamente con la Biblioteca al menos con un día de anticipación, y la aprobación se comunica por correo. Este asistente no agenda salas automáticamente.",
      cards: [
        {
          type: "resource",
          title: "Instrucciones: Reserva de Sala Rubén Darío",
          subtitle: "Aviso oficial de Biblioteca UAM con requisitos de coordinación.",
          badge: "Sitio externo",
          href: LIBRARY_CONTACT.roomNoticeUrl,
          external: true,
          externalHost: "biblioteca.uam.edu.ni"
        },
        {
          type: "resource",
          title: "Contacto y ubicación",
          subtitle: `PBX ${LIBRARY_CONTACT.phone} · Campus UAM, Managua.`,
          badge: "Atención",
          href: "/contacto",
          external: false
        }
      ]
    };
  }

  if (
    norm.includes("asesor") ||
    norm.includes("capacit") ||
    norm.includes("taller") ||
    norm.includes("induccion") ||
    norm.includes("referencia")
  ) {
    return {
      summary:
        "La Biblioteca ofrece asesorías en línea, servicio de referencia e inducciones y talleres sobre bases de datos, normas APA y búsqueda bibliográfica.",
      cards: [
        {
          type: "resource",
          title: "Inducciones, talleres y Catálogo de IA",
          subtitle: "Información de formación de usuarios en el portal.",
          badge: "Formación",
          href: "/capacitaciones-y-talleres",
          external: false
        },
        {
          type: "resource",
          title: "Formulario oficial de Servicio de Referencia / Capacitación",
          subtitle: "Solicitud en línea mediante Microsoft Forms de UAM.",
          badge: "Formulario externo",
          href: LIBRARY_CONTACT.trainingFormUrl,
          external: true,
          externalHost: "forms.office.com"
        },
        {
          type: "resource",
          title: "Asesorías en línea",
          subtitle: "Aviso informativo del equipo de Biblioteca UAM.",
          badge: "Sitio externo",
          href: LIBRARY_CONTACT.advisoryNoticeUrl,
          external: true,
          externalHost: "biblioteca.uam.edu.ni"
        }
      ]
    };
  }

  if (
    norm.includes("suger") ||
    norm.includes("donac") ||
    norm.includes("comprar") ||
    norm.includes("adquir")
  ) {
    return {
      summary:
        "Puedes sugerir nuevos libros o material bibliográfico mediante el formulario oficial de Sugerencias Bibliográficas. Para donaciones de libros, la Biblioteca evalúa primero estado, duplicados, temática y pertinencia académica antes de recibir el material.",
      cards: [
        {
          type: "resource",
          title: "Sugerencias bibliográficas",
          subtitle: "Formulario oficial para proponer compra o adquisición de material.",
          badge: "Formulario externo",
          href: LIBRARY_CONTACT.suggestionsFormUrl,
          external: true,
          externalHost: "docs.google.com"
        },
        {
          type: "resource",
          title: "Contacto y horarios de Biblioteca",
          subtitle: "Comunícate antes de llevar libros para donación.",
          badge: "Contacto",
          href: "/contacto",
          external: false
        }
      ]
    };
  }

  if (norm.includes("club") || norm.includes("lectur")) {
    return {
      summary:
        "La Biblioteca cuenta con el Club de Lectura UAM para cultivar el hábito de lectura y compartir técnicas lectoras. Puedes unirte por su grupo oficial de WhatsApp o revisar sus novedades en Noticias.",
      cards: [
        {
          type: "resource",
          title: "Únete al Club de Lectura UAM",
          subtitle: "Invitación oficial al grupo de WhatsApp del Club de Lectura.",
          badge: "Enlace externo",
          href: LIBRARY_CONTACT.readingClubWhatsappUrl,
          external: true,
          externalHost: "chat.whatsapp.com"
        },
        {
          type: "resource",
          title: "Noticias de la Biblioteca",
          subtitle: "Actividades recientes del Club de Lectura y la Biblioteca.",
          badge: "Noticias",
          href: "/noticias",
          external: false
        }
      ]
    };
  }

  if (norm.includes("acervo") || norm.includes("repositorio")) {
    return {
      summary:
        "El Repositorio Institucional (Acervo UAM) es público y reúne producción académica institucional. Además, en BiblioUAM puedes explorar fichas y colecciones digitales integradas en este portal.",
      cards: [
        {
          type: "resource",
          title: "Repositorio Institucional (Acervo UAM)",
          subtitle: "Acceso público directo al repositorio institucional de la UAM.",
          badge: "Público · Externo",
          href: LIBRARY_CONTACT.repositoryUrl,
          external: true,
          externalHost: "acervo.uam.edu.ni"
        },
        {
          type: "resource",
          title: "BiblioUAM",
          subtitle: "Catálogo unificado de tesis y colecciones digitales del portal.",
          badge: "Portal UAM",
          href: "/bibliouam",
          external: false
        }
      ]
    };
  }

  if (
    norm.includes("koha") ||
    norm.includes("catalogo") ||
    norm.includes("fisico") ||
    norm.includes("estanter")
  ) {
    return {
      summary:
        "El Catálogo Bibliográfico (Koha OPAC) permite verificar libros físicos y su ubicación en estantería dentro de la Biblioteca Pablo Antonio Cuadra.",
      cards: [
        {
          type: "resource",
          title: "Catálogo Bibliográfico UAM (Koha)",
          subtitle: "Consulta libros físicos, ejemplares y ubicación en sala.",
          badge: "Sitio externo",
          href: LIBRARY_CONTACT.kohaCatalogUrl,
          external: true,
          externalHost: "biblioteca.uam.edu.ni:8000"
        }
      ]
    };
  }

  if (norm.includes("zotero") || norm.includes("mendeley") || norm.includes("gestor")) {
    return {
      summary:
        "La Biblioteca recomienda Zotero y Mendeley como gestores bibliográficos para organizar fuentes y generar citas (como APA 7.ª edición) automáticamente.",
      cards: [
        {
          type: "resource",
          title: "Zotero",
          subtitle: "Gestor bibliográfico abierto recomendado por Biblioteca UAM.",
          badge: "Herramienta externa",
          href: LIBRARY_CONTACT.zoteroUrl,
          external: true,
          externalHost: "zotero.org"
        },
        {
          type: "resource",
          title: "Mendeley Cite",
          subtitle: "Gestor de referencias e integración con procesador de texto.",
          badge: "Herramienta externa",
          href: LIBRARY_CONTACT.mendeleyUrl,
          external: true,
          externalHost: "mendeley.com"
        }
      ]
    };
  }

  if (norm.includes("boletin") || norm.includes("estadist")) {
    return {
      summary:
        "En Boletines y estadísticas puedes descargar los boletines bibliográficos oficiales (2022–2024) y recorrer las infografías estadísticas semestrales.",
      cards: [
        {
          type: "resource",
          title: "Boletines y estadísticas",
          subtitle: "Boletines bibliográficos en PDF e infografías mensuales.",
          badge: "Publicaciones",
          href: "/boletines-y-estadisticas",
          external: false
        }
      ]
    };
  }

  return {
    summary: `${LIBRARY_CONTACT.name} ofrece préstamo y consulta en sala, bases de datos por suscripción y acceso abierto, BiblioUAM, Repositorio Institucional (Acervo UAM), Catálogo Koha, boletines, capacitaciones, asesorías en línea y reserva de Sala Rubén Darío. ${live.headline}.`,
    cards: [
      {
        type: "status",
        isOpen: live.isOpen,
        headline: live.headline,
        detail: live.detail,
        schedule: live.schedule,
        href: "/contacto",
        actionLabel: "Ubicación y contacto"
      },
      {
        type: "resource",
        title: "Sobre la Biblioteca",
        subtitle: "Misión, visión y servicios de la Biblioteca Pablo Antonio Cuadra.",
        badge: "Institucional",
        href: "/biblioteca",
        external: false
      }
    ]
  };
}

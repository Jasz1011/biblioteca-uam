// Contenido, áreas, enlaces y logos reales tomados de https://biblioteca.uam.edu.ni/busqueda/.
// Se corrigió el espacio en blanco codificado (%20) en SpringerOpen y Biblioteca Virtual Miguel de Cervantes.

export const openAccessIntro =
  "Bienvenidos al espacio de bases de datos en acceso abierto, acá encontrarás una amplia colección de materiales y herramientas para aprender, compartir y crecer juntos. Los recursos están organizados por diferentes áreas del conocimiento, lo que te permitirá acceder fácilmente a la información según tu tema de interés. Nuestro compromiso es fomentar el acceso abierto al conocimiento, permitiendo que cada usuario explore y descargue los recursos que necesite.";

export type OpenAccessIconName =
  | "graduation"
  | "palette"
  | "cpu"
  | "construction"
  | "scale"
  | "atom"
  | "sprout"
  | "health"
  | "compass";

export type OpenAccessResource = {
  id: string;
  name: string;
  href: string;
  host: string;
  logo: string;
  logoWidth: number;
  logoHeight: number;
};

export type OpenAccessArea = {
  id: string;
  title: string;
  shortTitle: string;
  icon: OpenAccessIconName;
  accent: string;
  accentSoft: string;
  accentDeep: string;
  resources: readonly OpenAccessResource[];
};

const logoBase = "/images/uam-library/open-access";

export const openAccessAreas: readonly OpenAccessArea[] = [
  {
    id: "educacion-e-investigacion",
    title: "Educación e Investigación",
    shortTitle: "Educación",
    icon: "graduation",
    accent: "#007d87",
    accentSoft: "#e4f4f5",
    accentDeep: "#004e54",
    resources: [
      {
        id: "scielo",
        name: "SciELO",
        href: "https://www.scielo.org/",
        host: "scielo.org",
        logo: `${logoBase}/scielo.png`,
        logoWidth: 404,
        logoHeight: 225
      },
      {
        id: "eric",
        name: "ERIC",
        href: "https://eric.ed.gov/?q=Curriculum&pr=on&ft=on",
        host: "eric.ed.gov",
        logo: `${logoBase}/eric.png`,
        logoWidth: 525,
        logoHeight: 200
      },
      {
        id: "openalex",
        name: "OpenAlex",
        href: "https://openalex.org/",
        host: "openalex.org",
        logo: `${logoBase}/openalex.png`,
        logoWidth: 640,
        logoHeight: 259
      },
      {
        id: "latindex",
        name: "Latindex",
        href: "https://www.latindex.org/latindex/",
        host: "latindex.org",
        logo: `${logoBase}/latindex.png`,
        logoWidth: 640,
        logoHeight: 354
      },
      {
        id: "base-search",
        name: "BASE",
        href: "https://www.base-search.net/about/en/index.php",
        host: "base-search.net",
        logo: `${logoBase}/base-search.png`,
        logoWidth: 216,
        logoHeight: 79
      },
      {
        id: "oapen-edu",
        name: "OAPEN",
        href: "https://oapen.org/",
        host: "oapen.org",
        logo: `${logoBase}/oapen-edu.png`,
        logoWidth: 292,
        logoHeight: 76
      },
      {
        id: "oad",
        name: "Open Access Directory",
        href: "https://oad.simmons.edu/oadwiki/Main_Page",
        host: "oad.simmons.edu",
        logo: `${logoBase}/oad.png`,
        logoWidth: 640,
        logoHeight: 101
      },
      {
        id: "redalyc-edu",
        name: "Redalyc",
        href: "https://www.redalyc.org/",
        host: "redalyc.org",
        logo: `${logoBase}/redalyc-edu.png`,
        logoWidth: 157,
        logoHeight: 39
      },
      {
        id: "consensus",
        name: "Consensus",
        href: "https://consensus.app/",
        host: "consensus.app",
        logo: `${logoBase}/consensus.png`,
        logoWidth: 543,
        logoHeight: 282
      }
    ]
  },
  {
    id: "artes-sociales-periodismo-e-informacion",
    title: "Artes Sociales, Periodismo e Información",
    shortTitle: "Artes y Periodismo",
    icon: "palette",
    accent: "#9a4a2b",
    accentSoft: "#f9ece6",
    accentDeep: "#6c311a",
    resources: [
      {
        id: "openstax",
        name: "OpenStax",
        href: "https://openstax.org/",
        host: "openstax.org",
        logo: `${logoBase}/openstax.png`,
        logoWidth: 640,
        logoHeight: 435
      },
      {
        id: "pixabay",
        name: "Pixabay",
        href: "https://pixabay.com/es/",
        host: "pixabay.com",
        logo: `${logoBase}/pixabay.png`,
        logoWidth: 640,
        logoHeight: 640
      },
      {
        id: "kimuk",
        name: "Kímuk CONARE",
        href: "https://kimuk.conare.ac.cr/",
        host: "kimuk.conare.ac.cr",
        logo: `${logoBase}/kimuk.png`,
        logoWidth: 318,
        logoHeight: 78
      },
      {
        id: "quiroga",
        name: "Revista Quiroga",
        href: "https://revistaseug.ugr.es/index.php/quiroga/es",
        host: "revistaseug.ugr.es",
        logo: `${logoBase}/quiroga.png`,
        logoWidth: 253,
        logoHeight: 166
      },
      {
        id: "devenir",
        name: "Revista Devenir",
        href: "https://revistas.uni.edu.pe/index.php/devenir",
        host: "revistas.uni.edu.pe",
        logo: `${logoBase}/devenir.png`,
        logoWidth: 230,
        logoHeight: 75
      }
    ]
  },
  {
    id: "tecnologia-de-la-informacion-y-la-comunicacion",
    title: "Tecnología de la Información y la Comunicación",
    shortTitle: "Tecnología (TIC)",
    icon: "cpu",
    accent: "#1f5f8b",
    accentSoft: "#e6f0f8",
    accentDeep: "#143f5e",
    resources: [
      {
        id: "doaj",
        name: "DOAJ",
        href: "https://doaj.org/",
        host: "doaj.org",
        logo: `${logoBase}/doaj.png`,
        logoWidth: 273,
        logoHeight: 63
      },
      {
        id: "arxiv",
        name: "arXiv",
        href: "https://arxiv.org/",
        host: "arxiv.org",
        logo: `${logoBase}/arxiv.png`,
        logoWidth: 640,
        logoHeight: 265
      },
      {
        id: "springeropen",
        name: "SpringerOpen",
        href: "https://www.springeropen.com/",
        host: "springeropen.com",
        logo: `${logoBase}/springeropen.png`,
        logoWidth: 640,
        logoHeight: 171
      },
      {
        id: "openlibra",
        name: "OpenLibra",
        href: "https://openlibra.com/es/",
        host: "openlibra.com",
        logo: `${logoBase}/openlibra.png`,
        logoWidth: 606,
        logoHeight: 201
      },
      {
        id: "jstor",
        name: "JSTOR",
        href: "https://www.jstor.org/",
        host: "jstor.org",
        logo: `${logoBase}/jstor.png`,
        logoWidth: 322,
        logoHeight: 475
      },
      {
        id: "open-textbook-library",
        name: "Open Textbook Library",
        href: "https://open.umn.edu/opentextbooks/",
        host: "open.umn.edu",
        logo: `${logoBase}/open-textbook-library.png`,
        logoWidth: 588,
        logoHeight: 336
      }
    ]
  },
  {
    id: "ingenieria-industria-y-construccion",
    title: "Ingeniería, Industria y Construcción",
    shortTitle: "Ingeniería",
    icon: "construction",
    accent: "#8f5c14",
    accentSoft: "#f7f0e2",
    accentDeep: "#5f3d0b",
    resources: [
      {
        id: "national-academies-press",
        name: "National Academies Press",
        href: "https://nap.nationalacademies.org/",
        host: "nap.nationalacademies.org",
        logo: `${logoBase}/national-academies-press.png`,
        logoWidth: 640,
        logoHeight: 120
      },
      {
        id: "intechopen",
        name: "IntechOpen",
        href: "https://www.intechopen.com/",
        host: "intechopen.com",
        logo: `${logoBase}/intechopen.png`,
        logoWidth: 640,
        logoHeight: 330
      },
      {
        id: "doab",
        name: "DOAB",
        href: "https://www.doabooks.org/",
        host: "doabooks.org",
        logo: `${logoBase}/doab.png`,
        logoWidth: 640,
        logoHeight: 211
      },
      {
        id: "arqarqt",
        name: "Arqueología de la Arquitectura",
        href: "https://arqarqt.revistas.csic.es/index.php/arqarqt",
        host: "arqarqt.revistas.csic.es",
        logo: `${logoBase}/arqarqt.png`,
        logoWidth: 259,
        logoHeight: 76
      }
    ]
  },
  {
    id: "administracion-de-empresas-y-derecho",
    title: "Administración de Empresas y Derecho",
    shortTitle: "Empresas y Derecho",
    icon: "scale",
    accent: "#4a4e8c",
    accentSoft: "#ececf7",
    accentDeep: "#2f3363",
    resources: [
      {
        id: "hathitrust",
        name: "HathiTrust",
        href: "https://www.hathitrust.org/",
        host: "hathitrust.org",
        logo: `${logoBase}/hathitrust.png`,
        logoWidth: 640,
        logoHeight: 453
      },
      {
        id: "hapi",
        name: "HAPI (UCLA)",
        href: "https://hapi.ucla.edu/about",
        host: "hapi.ucla.edu",
        logo: `${logoBase}/hapi.png`,
        logoWidth: 187,
        logoHeight: 54
      },
      {
        id: "ingentaconnect",
        name: "Ingenta Connect",
        href: "https://www.ingentaconnect.com/",
        host: "ingentaconnect.com",
        logo: `${logoBase}/ingentaconnect.png`,
        logoWidth: 640,
        logoHeight: 209
      },
      {
        id: "cervantesvirtual",
        name: "Biblioteca Virtual Miguel de Cervantes",
        href: "https://www.cervantesvirtual.com/",
        host: "cervantesvirtual.com",
        logo: `${logoBase}/cervantesvirtual.jpg`,
        logoWidth: 552,
        logoHeight: 640
      }
    ]
  },
  {
    id: "ciencias-naturales-matematicas-y-estadistica",
    title: "Ciencias Naturales, Matemáticas y Estadística",
    shortTitle: "Ciencias Naturales",
    icon: "atom",
    accent: "#0d6b58",
    accentSoft: "#e4f3ef",
    accentDeep: "#07473a",
    resources: [
      {
        id: "sciencedirect",
        name: "ScienceDirect",
        href: "https://www.sciencedirect.com/",
        host: "sciencedirect.com",
        logo: `${logoBase}/sciencedirect.jpg`,
        logoWidth: 525,
        logoHeight: 579
      },
      {
        id: "cochrane-library",
        name: "Cochrane Library",
        href: "https://www.cochranelibrary.com/es/",
        host: "cochranelibrary.com",
        logo: `${logoBase}/cochrane-library.png`,
        logoWidth: 394,
        logoHeight: 640
      }
    ]
  },
  {
    id: "agricultura-silvicultura-pesca-y-veterinaria",
    title: "Agricultura, Silvicultura, Pesca y Veterinaria",
    shortTitle: "Agricultura",
    icon: "sprout",
    accent: "#3a6b2f",
    accentSoft: "#eaf3e6",
    accentDeep: "#25491d",
    resources: [
      {
        id: "agris",
        name: "AGRIS (FAO)",
        href: "https://agris.fao.org/es",
        host: "agris.fao.org",
        logo: `${logoBase}/agris.jpg`,
        logoWidth: 299,
        logoHeight: 100
      }
    ]
  },
  {
    id: "salud-y-bienestar",
    title: "Salud y Bienestar",
    shortTitle: "Salud y Bienestar",
    icon: "health",
    accent: "#9e2d45",
    accentSoft: "#f8e8ec",
    accentDeep: "#6e1c2e",
    resources: [
      {
        id: "bvsalud",
        name: "Biblioteca Virtual en Salud (BVS)",
        href: "https://bvsalud.org/es/",
        host: "bvsalud.org",
        logo: `${logoBase}/bvsalud.png`,
        logoWidth: 495,
        logoHeight: 524
      },
      {
        id: "medlineplus",
        name: "MedlinePlus",
        href: "https://medlineplus.gov/spanish/",
        host: "medlineplus.gov",
        logo: `${logoBase}/medlineplus.png`,
        logoWidth: 640,
        logoHeight: 145
      },
      {
        id: "infomed",
        name: "Infomed",
        href: "https://www.sld.cu/",
        host: "sld.cu",
        logo: `${logoBase}/infomed.png`,
        logoWidth: 515,
        logoHeight: 133
      },
      {
        id: "elsevier",
        name: "Elsevier",
        href: "https://www.elsevier.com/",
        host: "elsevier.com",
        logo: `${logoBase}/elsevier.jpg`,
        logoWidth: 525,
        logoHeight: 579
      },
      {
        id: "medigraphic",
        name: "Medigraphic",
        href: "https://www.medigraphic.com/newMedi/",
        host: "medigraphic.com",
        logo: `${logoBase}/medigraphic.jpg`,
        logoWidth: 206,
        logoHeight: 138
      },
      {
        id: "scicentral",
        name: "SciCentral",
        href: "https://www.scicentral.com/",
        host: "scicentral.com",
        logo: `${logoBase}/scicentral.png`,
        logoWidth: 197,
        logoHeight: 102
      }
    ]
  },
  {
    id: "servicios",
    title: "Servicios",
    shortTitle: "Servicios",
    icon: "compass",
    accent: "#00616a",
    accentSoft: "#e6f2f3",
    accentDeep: "#003f46",
    resources: [
      {
        id: "oapen-servicios",
        name: "OAPEN",
        href: "https://www.oapen.org/home",
        host: "oapen.org",
        logo: `${logoBase}/oapen-servicios.png`,
        logoWidth: 640,
        logoHeight: 376
      },
      {
        id: "redalyc-servicios",
        name: "Redalyc",
        href: "https://www.redalyc.org/home.oa",
        host: "redalyc.org",
        logo: `${logoBase}/redalyc-servicios.jpg`,
        logoWidth: 640,
        logoHeight: 141
      },
      {
        id: "semantic-scholar",
        name: "Semantic Scholar",
        href: "https://www.semanticscholar.org/",
        host: "semanticscholar.org",
        logo: `${logoBase}/semantic-scholar.jpg`,
        logoWidth: 300,
        logoHeight: 55
      },
      {
        id: "worldwidescience",
        name: "WorldWideScience",
        href: "https://worldwidescience.org/",
        host: "worldwidescience.org",
        logo: `${logoBase}/worldwidescience.png`,
        logoWidth: 300,
        logoHeight: 132
      }
    ]
  }
] as const;

export const totalOpenAccessResources = openAccessAreas.reduce(
  (sum, area) => sum + area.resources.length,
  0
);

// Selección variada de logos reales para la vitrina luminosa de cabecera
export const heroShowcaseColumnA: readonly OpenAccessResource[] = [
  openAccessAreas[0]!.resources[0]!, // SciELO
  openAccessAreas[2]!.resources[1]!, // arXiv
  openAccessAreas[7]!.resources[0]!, // BVS
  openAccessAreas[1]!.resources[0]!, // OpenStax
  openAccessAreas[4]!.resources[0]!, // HathiTrust
  openAccessAreas[8]!.resources[2]!, // Semantic Scholar
  openAccessAreas[5]!.resources[1]!, // Cochrane Library
  openAccessAreas[3]!.resources[1]! // IntechOpen
];

export const heroShowcaseColumnB: readonly OpenAccessResource[] = [
  openAccessAreas[0]!.resources[2]!, // OpenAlex
  openAccessAreas[2]!.resources[4]!, // JSTOR
  openAccessAreas[5]!.resources[0]!, // ScienceDirect
  openAccessAreas[0]!.resources[8]!, // Consensus
  openAccessAreas[2]!.resources[0]!, // DOAJ
  openAccessAreas[7]!.resources[1]!, // MedlinePlus
  openAccessAreas[6]!.resources[0]!, // AGRIS
  openAccessAreas[0]!.resources[3]! // Latindex
];

import type { ThesisContract } from "./index.js";

export type CatalogThesis = ThesisContract & {
  isDemo?: boolean;
  career?: string;
};

// Local visual fixture only. Never an automatic substitute for institutional content.
export function thesisPreviewEnabled(): boolean {
  return (
    process.env.APP_ENV === "development" &&
    process.env.NODE_ENV !== "production" &&
    process.env.THESIS_PREVIEW_ENABLED === "true"
  );
}

const originalTheses: readonly CatalogThesis[] = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    externalId: "demo-thesis-001",
    slug: "demo-arquitectura-bioclimatica-managua",
    title: "Estrategias bioclimáticas para espacios universitarios en Managua",
    abstract:
      "Exploración académica ficticia sobre ventilación pasiva, sombra y confort térmico aplicados a espacios de aprendizaje en el contexto urbano de Managua.",
    authors: ["Valeria Rojas Méndez"],
    faculty: "Ingeniería y Arquitectura",
    career: "Arquitectura",
    year: 2025,
    keywords: ["arquitectura", "sostenibilidad", "confort térmico"],
    sourceUrl: "",
    isDemo: true
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    externalId: "demo-thesis-002",
    slug: "demo-alfabetizacion-informacional-universitaria",
    title: "Alfabetización informacional y hábitos de investigación universitaria",
    abstract:
      "Estudio ficticio que examina cómo la formación en búsqueda, evaluación y citación de fuentes puede fortalecer los procesos de investigación estudiantil.",
    authors: ["Sofía Álvarez Ruiz"],
    faculty: "Humanidades y Comunicación",
    career: "Comunicación y Relaciones Públicas",
    year: 2024,
    keywords: ["alfabetización informacional", "investigación", "educación superior"],
    sourceUrl: "",
    isDemo: true
  },
  {
    id: "10000000-0000-4000-8000-000000000003",
    externalId: "demo-thesis-003",
    slug: "demo-transformacion-digital-mipymes",
    title: "Transformación digital y competitividad en mipymes nicaragüenses",
    abstract:
      "Propuesta ficticia de análisis sobre adopción tecnológica, capacidades organizacionales y oportunidades de mejora para pequeñas y medianas empresas.",
    authors: ["Daniel Herrera Cruz"],
    faculty: "Ciencias Económicas y Administrativas",
    career: "Administración de Empresas",
    year: 2025,
    keywords: ["transformación digital", "mipymes", "competitividad"],
    sourceUrl: "",
    isDemo: true
  },
  {
    id: "10000000-0000-4000-8000-000000000004",
    externalId: "demo-thesis-004",
    slug: "demo-telemedicina-atencion-primaria",
    title: "Telemedicina como apoyo a la atención primaria en comunidades rurales",
    abstract:
      "Escenario académico ficticio sobre barreras, condiciones técnicas y criterios de usabilidad para servicios de orientación médica a distancia.",
    authors: ["Mariana López Salinas"],
    faculty: "Ciencias Médicas",
    career: "Medicina",
    year: 2023,
    keywords: ["telemedicina", "salud digital", "atención primaria"],
    sourceUrl: "",
    isDemo: true
  },
  {
    id: "10000000-0000-4000-8000-000000000005",
    externalId: "demo-thesis-005",
    slug: "demo-mediacion-conflictos-comunitarios",
    title: "Mediación y acceso a justicia en conflictos comunitarios",
    abstract:
      "Investigación ficticia orientada a describir mecanismos alternos de resolución de conflictos y su posible aporte al acceso oportuno a justicia.",
    authors: ["Gabriel Morales Vega"],
    faculty: "Ciencias Jurídicas",
    career: "Derecho",
    year: 2024,
    keywords: ["mediación", "acceso a justicia", "comunidad"],
    sourceUrl: "",
    isDemo: true
  },
  {
    id: "10000000-0000-4000-8000-000000000006",
    externalId: "demo-thesis-006",
    slug: "demo-experiencia-usuario-servicios-publicos",
    title: "Experiencia de usuario en plataformas digitales de servicios públicos",
    abstract:
      "Evaluación ficticia de claridad, accesibilidad y confianza en recorridos digitales utilizados para consultar información y completar trámites.",
    authors: ["Camila Espinoza Reyes"],
    faculty: "Ingeniería y Arquitectura",
    career: "Ingeniería en Sistemas de Información",
    year: 2023,
    keywords: ["experiencia de usuario", "accesibilidad", "servicios digitales"],
    sourceUrl: "",
    isDemo: true
  },
  {
    id: "10000000-0000-4000-8000-000000000007",
    externalId: "demo-thesis-007",
    slug: "demo-comunicacion-cientifica-redes-sociales",
    title: "Comunicación científica universitaria en redes sociales",
    abstract:
      "Análisis ficticio de formatos, lenguaje y prácticas de divulgación para acercar resultados académicos a públicos no especializados.",
    authors: ["Andrés Castillo Duarte"],
    faculty: "Humanidades y Comunicación",
    career: "Comunicación y Relaciones Públicas",
    year: 2022,
    keywords: ["comunicación científica", "divulgación", "redes sociales"],
    sourceUrl: "",
    isDemo: true
  },
  {
    id: "10000000-0000-4000-8000-000000000008",
    externalId: "demo-thesis-008",
    slug: "demo-finanzas-sostenibles-inversion",
    title: "Criterios de sostenibilidad en decisiones de inversión empresarial",
    abstract:
      "Modelo académico ficticio para organizar factores ambientales, sociales y de gobernanza dentro de procesos de evaluación financiera.",
    authors: ["Isabella Navarro León"],
    faculty: "Ciencias Económicas y Administrativas",
    career: "Finanzas",
    year: 2022,
    keywords: ["finanzas sostenibles", "inversión", "gobernanza"],
    sourceUrl: "",
    isDemo: true
  }
] as const;

const subjects = [
  [
    "Ingeniería y Arquitectura",
    "Ingeniería en Sistemas de Información",
    "sistemas digitales",
    "accesibilidad",
    "gestión de información",
    "seguridad web",
    "redes universitarias",
    "servicios en línea",
    "calidad de software",
    "aprendizaje digital"
  ],
  [
    "Ingeniería y Arquitectura",
    "Arquitectura",
    "ventilación natural",
    "vivienda urbana",
    "espacios de lectura",
    "movilidad peatonal",
    "patrimonio arquitectónico",
    "paisaje urbano",
    "iluminación pasiva",
    "materiales locales"
  ],
  [
    "Ciencias Económicas y Administrativas",
    "Administración de Empresas",
    "emprendimiento",
    "gestión de inventarios",
    "comercio electrónico",
    "organización empresarial",
    "logística",
    "servicio al cliente",
    "consumo responsable",
    "planeación estratégica"
  ],
  [
    "Ciencias Médicas",
    "Medicina",
    "educación sanitaria",
    "prevención comunitaria",
    "salud digital",
    "hábitos de sueño",
    "promoción de la salud",
    "orientación nutricional",
    "atención primaria",
    "comunicación clínica"
  ],
  [
    "Ciencias Jurídicas",
    "Derecho",
    "mediación comunitaria",
    "protección de datos",
    "acceso a justicia",
    "contratación electrónica",
    "educación jurídica",
    "derechos del consumidor",
    "transparencia",
    "propiedad intelectual"
  ],
  [
    "Humanidades y Comunicación",
    "Comunicación y Relaciones Públicas",
    "divulgación científica",
    "lectura digital",
    "comunicación institucional",
    "alfabetización mediática",
    "narrativas audiovisuales",
    "participación estudiantil",
    "periodismo universitario",
    "comunicación inclusiva"
  ],
  [
    "Ciencias Económicas y Administrativas",
    "Finanzas",
    "educación financiera",
    "presupuestos",
    "inversión sostenible",
    "gestión del riesgo",
    "inclusión financiera",
    "ahorro",
    "evaluación de proyectos",
    "contabilidad digital"
  ]
] as const;
const approaches = [
  "Diagnóstico de",
  "Propuesta de mejora para",
  "Evaluación de",
  "Diseño de una estrategia para"
];
const generated: CatalogThesis[] = subjects.flatMap(([faculty, career, ...topics], area) =>
  topics.map((topic, i) => {
    const number = 9 + area * 8 + i;
    const id = String(number).padStart(3, "0");
    return {
      id: "10000000-0000-4000-8000-" + String(number).padStart(12, "0"),
      externalId: "demo-thesis-" + id,
      slug: "demo-coleccion-" + id,
      title: approaches[i % approaches.length] + " " + topic + " en el contexto universitario",
      abstract:
        "Estudio ficticio de " +
        career +
        " sobre " +
        topic +
        ". Esta ficha permite explorar clasificación, búsqueda y acceso identificado con un documento común de muestra; no contiene resultados de investigación.",
      authors: ["Autoría de muestra " + id],
      faculty,
      career,
      year: 2021 + ((i + area) % 6),
      keywords: [topic, career, "investigación universitaria"],
      sourceUrl: "",
      isDemo: true
    };
  })
);
export const demoTheses: readonly CatalogThesis[] = [...originalTheses, ...generated];

export function findDemoThesis(slug: string): CatalogThesis | undefined {
  return demoTheses.find((item) => item.slug === slug);
}

import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { createPrismaClient } from "../src/client.js";

config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)), quiet: true });

const prisma = createPrismaClient();
const publishedAt = new Date("2026-08-01T14:00:00.000Z");
const MANAGUA_UTC_OFFSET_MS = 6 * 60 * 60 * 1_000;

function assertDevelopmentSeedEnvironment(): void {
  const appEnvironment = process.env.APP_ENV?.toLowerCase();
  if (!appEnvironment) {
    throw new Error("APP_ENV es obligatorio para ejecutar la semilla sintética");
  }
  if (appEnvironment !== "development" && appEnvironment !== "test") {
    throw new Error(
      `La semilla sintética solo puede ejecutarse en development o test; APP_ENV=${appEnvironment}`
    );
  }
}

function startOfCurrentManaguaDay(now: Date): Date {
  const managuaClock = new Date(now.getTime() - MANAGUA_UTC_OFFSET_MS);
  return new Date(
    Date.UTC(
      managuaClock.getUTCFullYear(),
      managuaClock.getUTCMonth(),
      managuaClock.getUTCDate(),
      6
    )
  );
}

function distributedTimeToday(now: Date, index: number, total: number): Date {
  const firstPossibleTime = startOfCurrentManaguaDay(now).getTime() + 8 * 60 * 1_000;
  const lastPossibleTime = Math.max(firstPossibleTime, now.getTime() - 60 * 1_000);
  const fraction = (index + 1) / (total + 1);
  return new Date(firstPossibleTime + (lastPossibleTime - firstPossibleTime) * fraction);
}

function stableDevelopmentUuid(namespace: "visit" | "access", index: number): string {
  const base = namespace === "visit" ? "8f4a1a10-0b5e-4a65-9c01" : "9b5b2b20-1c6f-4b76-8d02";
  return `${base}-${index.toString(16).padStart(12, "0")}`;
}

async function seedOperationalActivity(): Promise<void> {
  const now = new Date();
  const identities = [];

  for (let index = 1; index <= 24; index += 1) {
    const identity = await prisma.institutionalIdentityRef.upsert({
      where: {
        provider_externalRef: {
          provider: "development-directory",
          externalRef: `demo-ref-${index.toString().padStart(3, "0")}`
        }
      },
      update: {
        displayLabel: `Estudiante demo ${index.toString().padStart(3, "0")}`,
        isDevelopmentSeed: true
      },
      create: {
        provider: "development-directory",
        externalRef: `demo-ref-${index.toString().padStart(3, "0")}`,
        displayLabel: `Estudiante demo ${index.toString().padStart(3, "0")}`,
        isDevelopmentSeed: true
      }
    });
    identities.push(identity);
  }

  const kioskFixtures = [
    {
      code: "KIOSK-DEMO-01",
      name: "Recepción principal",
      location: "Acceso principal — demostración",
      status: "ONLINE" as const,
      lastSeenAt: new Date(now.getTime() - 2 * 60 * 1_000)
    },
    {
      code: "KIOSK-DEMO-02",
      name: "Recepción norte",
      location: "Acceso secundario — demostración",
      status: "ONLINE" as const,
      lastSeenAt: new Date(now.getTime() - 7 * 60 * 1_000)
    },
    {
      code: "KIOSK-DEMO-03",
      name: "Puesto de apoyo",
      location: "Mostrador de orientación — demostración",
      status: "ATTENTION" as const,
      lastSeenAt: new Date(now.getTime() - 38 * 60 * 1_000)
    },
    {
      code: "KIOSK-DEMO-04",
      name: "Kiosco móvil",
      location: "Ubicación de prueba",
      status: "OFFLINE" as const,
      lastSeenAt: new Date(now.getTime() - 26 * 60 * 60 * 1_000)
    }
  ];
  const kiosks = [];

  for (const fixture of kioskFixtures) {
    const kiosk = await prisma.kioskDevice.upsert({
      where: { code: fixture.code },
      update: { ...fixture, isDevelopmentSeed: true },
      create: { ...fixture, isDevelopmentSeed: true }
    });
    kiosks.push(kiosk);
  }

  const visitCount = 37;
  for (let index = 0; index < visitCount; index += 1) {
    const data = {
      identityRefId: identities[index % identities.length]!.id,
      kioskDeviceId: kiosks[index % 5 === 0 ? 1 : 0]!.id,
      method: index % 6 === 0 ? ("MANUAL" as const) : ("OCR" as const),
      result: index % 9 === 0 ? ("MANUAL_REVIEW" as const) : ("VERIFIED" as const),
      occurredAt: distributedTimeToday(now, index, visitCount),
      isDevelopmentSeed: true
    };
    await prisma.visit.upsert({
      where: { id: stableDevelopmentUuid("visit", index + 1) },
      update: data,
      create: { id: stableDevelopmentUuid("visit", index + 1), ...data }
    });
  }

  const destinations = [
    ["portal", "Portal Biblioteca UAM", "Portal"],
    ["vlex", "vLex", "Bases de datos"],
    ["elibro", "eLibro", "Bases de datos"],
    ["ebscohost", "EBSCOhost", "Bases de datos"],
    ["digitalia", "Digitalia", "Bases de datos"],
    ["acervo", "Acervo UAM", "Repositorio"],
    ["koha", "Catálogo Koha", "Catálogo"],
    ["revistas", "Portal de revistas UAM", "Revistas"]
  ] as const;
  const accessEventCount = 49;

  for (let index = 0; index < accessEventCount; index += 1) {
    const isPortalSession = index % 3 === 0;
    const destination = isPortalSession
      ? destinations[0]
      : destinations[(index % (destinations.length - 1)) + 1]!;
    const data = {
      identityRefId: identities[(index * 5) % identities.length]!.id,
      kind: isPortalSession ? ("LOGIN_SUCCESS" as const) : ("ACCESS_INITIATED" as const),
      destinationCode: destination[0],
      destinationLabel: destination[1],
      destinationCategory: destination[2],
      outcome: isPortalSession
        ? ("SUCCESS" as const)
        : index % 17 === 0
          ? ("UNAVAILABLE" as const)
          : ("REDIRECTED" as const),
      occurredAt: distributedTimeToday(now, index, accessEventCount),
      isDevelopmentSeed: true
    };
    await prisma.digitalAccessEvent.upsert({
      where: { id: stableDevelopmentUuid("access", index + 1) },
      update: data,
      create: { id: stableDevelopmentUuid("access", index + 1), ...data }
    });
  }
}

async function seed(): Promise<void> {
  assertDevelopmentSeedEnvironment();
  const category = await prisma.newsCategory.upsert({
    where: { slug: "vida-bibliotecaria" },
    update: { name: "Vida bibliotecaria" },
    create: { name: "Vida bibliotecaria", slug: "vida-bibliotecaria" }
  });

  const pages = [
    {
      slug: "biblioteca",
      title: "Una biblioteca para aprender, investigar y crear",
      summary:
        "La Biblioteca Pablo Antonio Cuadra acompaña la formación y la investigación de la comunidad UAM.",
      body: "Facilitamos el acceso, la conservación y la difusión de información científica. Nuestros espacios y servicios apoyan el estudio individual, el trabajo colaborativo, la docencia y la formación continua. Este contenido es editorial de desarrollo y debe ser validado por la Biblioteca UAM."
    },
    {
      slug: "accesibilidad",
      title: "Accesibilidad",
      summary:
        "Nuestro compromiso es ofrecer una experiencia que pueda utilizar la mayor cantidad de personas posible.",
      body: "El portal se construye con objetivo WCAG 2.2 nivel AA: navegación por teclado, foco visible, estructura semántica, contraste suficiente y respeto a la preferencia de movimiento reducido. Si encontrás una barrera, comunícala por los canales de contacto."
    },
    {
      slug: "privacidad",
      title: "Privacidad",
      summary: "Principios provisionales para un tratamiento responsable de la información.",
      body: "El portal público minimiza la recolección de datos. No almacena claves institucionales ni imágenes de carnets. Las políticas finales de retención, analítica y derechos de las personas deberán ser aprobadas por la UAM antes de producción."
    }
  ];

  for (const page of pages) {
    await prisma.contentPage.upsert({
      where: { slug: page.slug },
      update: { status: "DRAFT", isDevelopmentSeed: true },
      create: {
        ...page,
        status: "DRAFT",
        publishedAt,
        isDevelopmentSeed: true
      }
    });
  }

  const services = [
    [
      "asesoria-bibliografica",
      "Asesoría bibliográfica",
      "Orientación para formular búsquedas, evaluar fuentes y organizar una estrategia de investigación.",
      "Estudiantes, docentes e investigadores"
    ],
    [
      "formacion-de-usuarios",
      "Formación de usuarios",
      "Talleres sobre bases de datos, citación, gestores bibliográficos y uso ético de la información.",
      "Comunidad UAM"
    ],
    [
      "reserva-de-espacios",
      "Espacios para estudiar",
      "Información y acompañamiento para utilizar salas individuales o de trabajo colaborativo.",
      "Comunidad UAM"
    ]
  ] as const;

  for (const [slug, name, summary, audience] of services) {
    await prisma.libraryService.upsert({
      where: { slug },
      update: { status: "DRAFT", isDevelopmentSeed: true },
      create: {
        slug,
        name,
        summary,
        body: `${summary} Las condiciones y disponibilidad mostradas son contenido de desarrollo pendiente de aprobación institucional.`,
        audience,
        status: "DRAFT",
        publishedAt,
        isDevelopmentSeed: true
      }
    });
  }

  const resources = [
    [
      "repositorio-institucional",
      "Repositorio institucional",
      "Producción académica y documentos preservados por la UAM.",
      "Producción académica",
      "https://acervo.uam.edu.ni"
    ],
    [
      "portal-de-revistas",
      "Portal de revistas UAM",
      "Revistas científicas de acceso abierto publicadas por la Universidad.",
      "Revistas",
      "https://portalderevistas.uam.edu.ni"
    ],
    [
      "bases-de-datos",
      "Bases de datos académicas",
      "Colecciones especializadas; algunas requieren una sesión institucional válida.",
      "Bases de datos",
      null
    ]
  ] as const;

  for (const [slug, title, description, categoryName, accessUrl] of resources) {
    await prisma.digitalResource.upsert({
      where: { slug },
      update: { status: "DRAFT", isDevelopmentSeed: true },
      create: {
        slug,
        title,
        description,
        category: categoryName,
        accessUrl,
        accessNote: accessUrl ? "Sitio oficial externo" : "Integración institucional pendiente",
        status: "DRAFT",
        publishedAt,
        isDevelopmentSeed: true
      }
    });
  }

  const news = [
    {
      slug: "nueva-experiencia-digital-en-construccion",
      title: "Una nueva experiencia digital para la Biblioteca UAM",
      excerpt:
        "La fundación tecnológica del nuevo portal prioriza descubrimiento, accesibilidad y conexión segura con servicios institucionales.",
      body: "El proyecto inicia con una plataforma pública unificada y un backoffice editorial. Las integraciones con catálogo, repositorio, revistas e identidad se incorporarán mediante contratos autorizados. Esta noticia es un seed de desarrollo, no una comunicación oficial."
    },
    {
      slug: "taller-busqueda-academica-desarrollo",
      title: "Taller de estrategias de búsqueda académica",
      excerpt:
        "Una actividad editorial de ejemplo para probar la publicación de noticias y eventos.",
      body: "El contenido, la fecha y la convocatoria son ficticios y existen únicamente para verificar el sistema de gestión editorial."
    }
  ];

  for (const article of news) {
    await prisma.newsArticle.upsert({
      where: { slug: article.slug },
      update: { status: "DRAFT", isDevelopmentSeed: true },
      create: {
        ...article,
        categoryId: category.id,
        status: "DRAFT",
        publishedAt,
        isDevelopmentSeed: true
      }
    });
  }

  const events = [
    {
      slug: "induccion-recursos-digitales-desarrollo",
      title: "Inducción a recursos digitales",
      summary: "Recorrido de ejemplo por bases académicas, repositorio y herramientas de citación.",
      body: "Evento ficticio de desarrollo. La Biblioteca debe reemplazar o retirar esta publicación antes de cualquier despliegue institucional.",
      location: "Biblioteca Pablo Antonio Cuadra",
      startsAt: new Date("2026-09-10T16:00:00.000Z"),
      endsAt: new Date("2026-09-10T17:30:00.000Z")
    },
    {
      slug: "club-lectura-desarrollo",
      title: "Encuentro del club de lectura",
      summary: "Sesión editorial de ejemplo para explorar conversación y lectura crítica.",
      body: "Evento ficticio de desarrollo, pendiente de validación por la Biblioteca UAM.",
      location: "Sala colaborativa — ubicación por confirmar",
      startsAt: new Date("2026-09-18T21:00:00.000Z"),
      endsAt: new Date("2026-09-18T22:00:00.000Z")
    }
  ];

  for (const event of events) {
    await prisma.event.upsert({
      where: { slug: event.slug },
      update: { status: "DRAFT", isDevelopmentSeed: true },
      create: {
        ...event,
        status: "DRAFT",
        publishedAt,
        isDevelopmentSeed: true
      }
    });
  }

  const faqs = [
    [
      "¿Puedo consultar el portal sin iniciar sesión?",
      "Sí. Todas las páginas y recursos clasificados como públicos están disponibles sin autenticación.",
      "Acceso"
    ],
    [
      "¿El CIF funciona como contraseña?",
      "No. El CIF es un identificador institucional. La plataforma nunca lo trata como contraseña.",
      "Seguridad"
    ],
    [
      "¿Cómo accedo a recursos por suscripción?",
      "Cuando un recurso requiera permiso, el portal te dirigirá al proveedor institucional de identidad. La integración definitiva está pendiente.",
      "Recursos digitales"
    ]
  ] as const;

  let sortOrder = 0;
  for (const [question, answer, categoryName] of faqs) {
    const existing = await prisma.faqEntry.findFirst({ where: { question } });
    if (!existing) {
      await prisma.faqEntry.create({
        data: {
          question,
          answer,
          category: categoryName,
          sortOrder: sortOrder++,
          status: "DRAFT",
          publishedAt,
          isDevelopmentSeed: true
        }
      });
    }
  }

  const theses = [
    {
      externalId: "dev-thesis-001",
      slug: "arquitectura-bioclimatica-campus-universitario",
      title: "Estrategias bioclimáticas para espacios universitarios en Managua",
      abstract:
        "Referencia sintética creada para validar descubrimiento, filtros y detalle sin utilizar información personal real.",
      authors: ["Autoría ficticia de desarrollo"],
      faculty: "Ingeniería y Arquitectura",
      year: 2025,
      keywords: ["arquitectura", "sostenibilidad", "Managua"]
    },
    {
      externalId: "dev-thesis-002",
      slug: "alfabetizacion-informacional-educacion-superior",
      title: "Alfabetización informacional en la educación superior",
      abstract:
        "Registro sintético para probar la futura integración con el repositorio institucional.",
      authors: ["Autoría ficticia de desarrollo"],
      faculty: "Ciencias Jurídicas, Humanidades y Relaciones Internacionales",
      year: 2024,
      keywords: ["biblioteca", "educación", "información"]
    }
  ];

  for (const thesis of theses) {
    await prisma.thesisReference.upsert({
      where: { externalId: thesis.externalId },
      update: { status: "DRAFT", isDevelopmentSeed: true },
      create: {
        ...thesis,
        sourceUrl: "https://acervo.uam.edu.ni/",
        status: "DRAFT",
        isDevelopmentSeed: true
      }
    });
  }

  for (const provider of ["catalog", "theses", "journals"]) {
    await prisma.integrationStatus.upsert({
      where: { provider },
      update: {
        state: "development",
        message: "Adaptador de desarrollo; integración institucional pendiente",
        isDevelopmentSeed: true
      },
      create: {
        provider,
        state: "development",
        message: "Adaptador de desarrollo; integración institucional pendiente",
        isDevelopmentSeed: true
      }
    });
  }

  await seedOperationalActivity();
}

seed()
  .then(async () => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error("No fue posible cargar los seeds de desarrollo", error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });

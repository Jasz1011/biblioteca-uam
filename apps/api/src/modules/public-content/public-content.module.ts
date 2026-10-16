import { Controller, Get, Inject, Module, NotFoundException, Param, Query } from "@nestjs/common";
import { ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsString, MaxLength, MinLength } from "class-validator";
import type { PrismaClient } from "@biblioteca-uam/database";
import { PRISMA } from "../../database.module.js";

class SearchQueryDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim() : value
  )
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  q!: string;
}

const approvedPublicDirectory = [
  {
    id: "page-biblioteca",
    type: "página",
    title: "Biblioteca Pablo Antonio Cuadra",
    description: "Información, misión, visión y acompañamiento de la Biblioteca UAM.",
    href: "/biblioteca"
  },
  {
    id: "services-directory",
    type: "servicios",
    title: "Servicios de la Biblioteca",
    description: "Préstamo, espacios, asesorías, capacitaciones y acompañamiento académico.",
    href: "/servicios"
  },
  {
    id: "resources-directory",
    type: "recursos",
    title: "Recursos digitales",
    description: "Catálogo, repositorio, revistas y bases de datos académicas.",
    href: "/recursos"
  },
  {
    id: "theses-directory",
    type: "tesis",
    title: "Tesis y producción académica",
    description: "Acceso identificado al Repositorio Institucional UAM.",
    href: "/tesis"
  },
  {
    id: "news-directory",
    type: "noticias",
    title: "Noticias de la Biblioteca",
    description: "Historias y publicaciones públicas verificadas de la comunidad UAM.",
    href: "/noticias"
  },
  {
    id: "events-directory",
    type: "eventos",
    title: "Calendario de eventos",
    description: "Actividades públicas y acceso a la agenda oficial de la Biblioteca.",
    href: "/eventos"
  },
  {
    id: "faq-directory",
    type: "preguntas frecuentes",
    title: "Preguntas frecuentes",
    description: "Respuestas sobre servicios, préstamos, recursos digitales y donaciones.",
    href: "/preguntas-frecuentes"
  }
] as const;

function normalizedSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-NI");
}

function pagination(pageValue?: string, pageSizeValue?: string) {
  const page = Math.max(1, Number.parseInt(pageValue ?? "1", 10) || 1);
  const pageSize = Math.min(50, Math.max(1, Number.parseInt(pageSizeValue ?? "12", 10) || 12));
  return { page, pageSize, skip: (page - 1) * pageSize };
}

@ApiTags("public-content")
@Controller()
export class PublicContentController {
  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  @Get("content/pages/:slug")
  @ApiOperation({ summary: "Página editorial publicada" })
  async page(@Param("slug") slug: string) {
    const page = await this.prisma.contentPage.findFirst({
      where: { slug, status: "PUBLISHED", isDevelopmentSeed: false }
    });
    if (!page) throw new NotFoundException("Página no encontrada");
    return { data: page };
  }

  @Get("services")
  async services() {
    return {
      data: await this.prisma.libraryService.findMany({
        where: { status: "PUBLISHED", isDevelopmentSeed: false },
        orderBy: { name: "asc" }
      })
    };
  }

  @Get("services/:slug")
  async service(@Param("slug") slug: string) {
    const service = await this.prisma.libraryService.findFirst({
      where: { slug, status: "PUBLISHED", isDevelopmentSeed: false }
    });
    if (!service) throw new NotFoundException("Servicio no encontrado");
    return { data: service };
  }

  @Get("resources")
  async resources() {
    return {
      data: await this.prisma.digitalResource.findMany({
        where: { status: "PUBLISHED", isDevelopmentSeed: false },
        orderBy: [{ category: "asc" }, { title: "asc" }]
      })
    };
  }

  @Get("resources/:slug")
  async resource(@Param("slug") slug: string) {
    const resource = await this.prisma.digitalResource.findFirst({
      where: { slug, status: "PUBLISHED", isDevelopmentSeed: false }
    });
    if (!resource) throw new NotFoundException("Recurso no encontrado");
    return { data: resource };
  }

  @Get("news")
  @ApiQuery({ name: "page", required: false })
  async news(@Query("page") pageValue?: string, @Query("pageSize") pageSizeValue?: string) {
    const { page, pageSize, skip } = pagination(pageValue, pageSizeValue);
    const where = { status: "PUBLISHED" as const, isDevelopmentSeed: false };
    const [data, total] = await Promise.all([
      this.prisma.newsArticle.findMany({
        where,
        include: { category: true },
        orderBy: { publishedAt: "desc" },
        skip,
        take: pageSize
      }),
      this.prisma.newsArticle.count({ where })
    ]);
    return { data, meta: { total, page, pageSize } };
  }

  @Get("news/:slug")
  async newsArticle(@Param("slug") slug: string) {
    const article = await this.prisma.newsArticle.findFirst({
      where: { slug, status: "PUBLISHED", isDevelopmentSeed: false },
      include: { category: true }
    });
    if (!article) throw new NotFoundException("Noticia no encontrada");
    return { data: article };
  }

  @Get("events")
  async events() {
    return {
      data: await this.prisma.event.findMany({
        where: { status: "PUBLISHED", isDevelopmentSeed: false },
        orderBy: { startsAt: "asc" }
      })
    };
  }

  @Get("events/:slug")
  async event(@Param("slug") slug: string) {
    const event = await this.prisma.event.findFirst({
      where: { slug, status: "PUBLISHED", isDevelopmentSeed: false }
    });
    if (!event) throw new NotFoundException("Evento no encontrado");
    return { data: event };
  }

  @Get("faq")
  async faq() {
    return {
      data: await this.prisma.faqEntry.findMany({
        where: { status: "PUBLISHED", isDevelopmentSeed: false },
        orderBy: { sortOrder: "asc" }
      })
    };
  }

  @Get("theses")
  async theses(@Query("q") query?: string) {
    const q = query?.trim();
    return {
      data: await this.prisma.thesisReference.findMany({
        where: {
          status: "PUBLISHED",
          isDevelopmentSeed: false,
          ...(q
            ? {
                OR: [
                  { title: { contains: q, mode: "insensitive" } },
                  { abstract: { contains: q, mode: "insensitive" } },
                  { faculty: { contains: q, mode: "insensitive" } }
                ]
              }
            : {})
        },
        orderBy: [{ year: "desc" }, { title: "asc" }]
      })
    };
  }

  @Get("theses/:slug")
  async thesis(@Param("slug") slug: string) {
    const thesis = await this.prisma.thesisReference.findFirst({
      where: { slug, status: "PUBLISHED", isDevelopmentSeed: false }
    });
    if (!thesis) throw new NotFoundException("Tesis no encontrada");
    return { data: thesis };
  }

  @Get("search")
  @ApiOperation({ summary: "Búsqueda en todo el contenido público publicado" })
  async search(@Query() query: SearchQueryDto) {
    const q = query.q;
    const normalizedQuery = normalizedSearchText(q);
    const [pages, news, events, services, resources, theses, faq] = await Promise.all([
      this.prisma.contentPage.findMany({
        where: {
          status: "PUBLISHED",
          isDevelopmentSeed: false,
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
            { body: { contains: q, mode: "insensitive" } }
          ]
        },
        take: 8
      }),
      this.prisma.newsArticle.findMany({
        where: {
          status: "PUBLISHED",
          isDevelopmentSeed: false,
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { excerpt: { contains: q, mode: "insensitive" } }
          ]
        },
        take: 8
      }),
      this.prisma.event.findMany({
        where: {
          status: "PUBLISHED",
          isDevelopmentSeed: false,
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
            { body: { contains: q, mode: "insensitive" } },
            { location: { contains: q, mode: "insensitive" } }
          ]
        },
        take: 8
      }),
      this.prisma.libraryService.findMany({
        where: {
          status: "PUBLISHED",
          isDevelopmentSeed: false,
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } }
          ]
        },
        take: 8
      }),
      this.prisma.digitalResource.findMany({
        where: {
          status: "PUBLISHED",
          isDevelopmentSeed: false,
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } }
          ]
        },
        take: 8
      }),
      this.prisma.thesisReference.findMany({
        where: {
          status: "PUBLISHED",
          isDevelopmentSeed: false,
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { abstract: { contains: q, mode: "insensitive" } }
          ]
        },
        take: 8
      }),
      this.prisma.faqEntry.findMany({
        where: {
          status: "PUBLISHED",
          isDevelopmentSeed: false,
          OR: [
            { question: { contains: q, mode: "insensitive" } },
            { answer: { contains: q, mode: "insensitive" } },
            { category: { contains: q, mode: "insensitive" } }
          ]
        },
        take: 8
      })
    ]);
    const databaseResults = [
      ...pages.map((item) => ({
        id: item.id,
        type: "página",
        title: item.title,
        description: item.summary,
        href: `/paginas/${item.slug}`
      })),
      ...news.map((item: { id: string; title: string; excerpt: string; slug: string }) => ({
        id: item.id,
        type: "noticia",
        title: item.title,
        description: item.excerpt,
        href: `/noticias/${item.slug}`
      })),
      ...events.map((item) => ({
        id: item.id,
        type: "evento",
        title: item.title,
        description: item.summary,
        href: `/eventos/${item.slug}`
      })),
      ...services.map((item: { id: string; name: string; summary: string; slug: string }) => ({
        id: item.id,
        type: "servicio",
        title: item.name,
        description: item.summary,
        href: `/servicios/${item.slug}`
      })),
      ...resources.map((item) => ({
        id: item.id,
        type: "recurso",
        title: item.title,
        description: item.description,
        href: `/recursos/${item.slug}`
      })),
      ...theses.map((item: { id: string; title: string; abstract: string; slug: string }) => ({
        id: item.id,
        type: "tesis",
        title: item.title,
        description: item.abstract,
        href: `/tesis/${item.slug}`
      })),
      ...faq.map((item) => ({
        id: item.id,
        type: "pregunta frecuente",
        title: item.question,
        description: item.answer,
        href: `/preguntas-frecuentes#faq-${item.id}`
      }))
    ];
    const directoryResults = approvedPublicDirectory.filter((item) =>
      normalizedSearchText(`${item.title} ${item.description} ${item.type}`).includes(
        normalizedQuery
      )
    );
    const knownDestinations = new Set<string>(directoryResults.map((item) => item.href));
    const data = [
      ...directoryResults,
      ...databaseResults.filter((item) => !knownDestinations.has(item.href))
    ];
    return { data, meta: { query: q, total: data.length } };
  }
}

@Module({ controllers: [PublicContentController] })
export class PublicContentModule {}

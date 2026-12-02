import {
  Controller,
  Get,
  Inject,
  Module,
  NotFoundException,
  Param,
  Query,
  ValidationPipe,
  type Type
} from "@nestjs/common";
import { ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength
} from "class-validator";
import type { DigitalResource, PrismaClient } from "@biblioteca-uam/database";
import { PRISMA } from "../../database.module.js";
import { publicThesis } from "./public-thesis.js";
import {
  collectionPage,
  parseCollectionQuery,
  publishedCollection
} from "../collection/collection.js";

class SearchQueryDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  q!: string;
}

class OptionalSearchQueryDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  q?: string;
}

class SlugParamDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;
}

class PaginationQueryDto {
  @Transform(({ value }: { value: unknown }) => (value === undefined ? 1 : Number(value)))
  @IsInt()
  @Min(1)
  page = 1;

  @Transform(({ value }: { value: unknown }) => (value === undefined ? 12 : Number(value)))
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize = 12;
}

// The development transpiler need not emit parameter type metadata.
function validateAs(expectedType: Type<unknown>) {
  return new ValidationPipe({
    expectedType,
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true
  });
}

const portalDirectory = [
  {
    id: "page-biblioteca",
    type: "página",
    title: "Biblioteca Pablo Antonio Cuadra",
    description: "Información sobre la Biblioteca UAM, misión, visión y equipo.",
    href: "/biblioteca"
  },
  {
    id: "library-help",
    type: "servicios",
    title: "Atención de Biblioteca",
    description: "Horario, reserva de sala, asesorías y sugerencias bibliográficas.",
    href: "/#atencion"
  },
  {
    id: "subscriptions",
    type: "recursos",
    title: "Bases de datos por suscripción",
    description: "Accesos por suscripción de la Biblioteca UAM.",
    href: "/#bases-de-datos"
  },
  {
    id: "open-access",
    type: "recursos",
    title: "Bases de datos en acceso abierto",
    description: "Directorio por área de conocimiento.",
    href: "/busqueda"
  },
  {
    id: "guides",
    type: "página",
    title: "Material bibliográfico",
    description: "Guías de usuario y tutoriales de Biblioteca UAM.",
    href: "/material-bibliografico"
  },
  {
    id: "theses-directory",
    type: "bibliouam",
    title: "BiblioUAM",
    description: "Catálogo digital y fichas de tesis del portal (antes BiblioDrive).",
    href: "/bibliouam"
  },
  {
    id: "news-directory",
    type: "noticias",
    title: "Noticias de la Biblioteca",
    description: "Noticias y archivo de la Biblioteca UAM.",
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

function pagination({ page, pageSize }: PaginationQueryDto) {
  return { page, pageSize, skip: (page - 1) * pageSize };
}

@ApiTags("public-content")
@Controller()
export class PublicContentController {
  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  @Get("content/pages/:slug")
  @ApiOperation({ summary: "Página editorial publicada" })
  async page(@Param(validateAs(SlugParamDto)) { slug }: SlugParamDto) {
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
  async service(@Param(validateAs(SlugParamDto)) { slug }: SlugParamDto) {
    const service = await this.prisma.libraryService.findFirst({
      where: { slug, status: "PUBLISHED", isDevelopmentSeed: false }
    });
    if (!service) throw new NotFoundException("Servicio no encontrado");
    return { data: service };
  }

  @Get("resources")
  async resources(): Promise<{ data: DigitalResource[] }> {
    const items = await this.prisma.digitalResource.findMany({
      where: { status: "PUBLISHED", isDevelopmentSeed: false },
      orderBy: [{ category: "asc" }, { title: "asc" }]
    });
    return {
      data: items.map((item) => ({
        ...item,
        accessUrl: item.accessPolicy === "PUBLIC" ? item.accessUrl : null
      }))
    };
  }

  @Get("resources/:slug")
  async resource(
    @Param(validateAs(SlugParamDto)) { slug }: SlugParamDto
  ): Promise<{ data: DigitalResource }> {
    const resource = await this.prisma.digitalResource.findFirst({
      where: { slug, status: "PUBLISHED", isDevelopmentSeed: false }
    });
    if (!resource) throw new NotFoundException("Recurso no encontrado");
    return {
      data: {
        ...resource,
        accessUrl: resource.accessPolicy === "PUBLIC" ? resource.accessUrl : null
      }
    };
  }

  @Get("news")
  @ApiQuery({ name: "page", required: false })
  @ApiQuery({ name: "pageSize", required: false })
  async news(@Query(validateAs(PaginationQueryDto)) query: PaginationQueryDto) {
    const { page, pageSize, skip } = pagination(query);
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
  async newsArticle(@Param(validateAs(SlugParamDto)) { slug }: SlugParamDto) {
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
  async event(@Param(validateAs(SlugParamDto)) { slug }: SlugParamDto) {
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
  async theses(@Query(validateAs(OptionalSearchQueryDto)) query: OptionalSearchQueryDto) {
    const q = query.q;
    return {
      data: (
        await this.prisma.thesisReference.findMany({
          where: {
            ...publishedCollection,
            materialType: "THESIS",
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
      ).map(publicThesis)
    };
  }

  @Get("theses/:slug")
  async thesis(@Param(validateAs(SlugParamDto)) { slug }: SlugParamDto) {
    const thesis = await this.prisma.thesisReference.findFirst({
      where: { slug, ...publishedCollection, materialType: "THESIS" }
    });
    if (!thesis) throw new NotFoundException("Tesis no encontrada");
    return { data: publicThesis(thesis) };
  }

  @Get("collection")
  async collection(@Query() query: unknown) {
    return { data: await collectionPage(this.prisma, parseCollectionQuery(query)) };
  }

  @Get("collection/:slug")
  async collectionRecord(@Param(validateAs(SlugParamDto)) { slug }: SlugParamDto) {
    const record = await this.prisma.thesisReference.findFirst({
      where: { slug, ...publishedCollection }
    });
    if (!record) throw new NotFoundException("Ficha no encontrada");
    return { data: publicThesis(record) };
  }

  @Get("search")
  @ApiOperation({ summary: "Búsqueda en todo el contenido público publicado" })
  async search(@Query(validateAs(SearchQueryDto)) query: SearchQueryDto) {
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
        type: "bibliouam",
        title: item.title,
        description: item.abstract,
        href: `/bibliouam/${item.slug}`
      })),
      ...faq.map((item) => ({
        id: item.id,
        type: "pregunta frecuente",
        title: item.question,
        description: item.answer,
        href: `/preguntas-frecuentes#faq-${item.id}`
      }))
    ];
    const directoryResults = portalDirectory.filter((item) =>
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

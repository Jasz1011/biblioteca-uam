import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Inject,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import type { PrismaClient } from "@biblioteca-uam/database";
import { permissions } from "@biblioteca-uam/auth";
import { PRISMA } from "../../database.module.js";
import {
  OidcGuard,
  PermissionGuard,
  RequirePermission,
  type AuthenticatedRequest
} from "../../common/oidc.guard.js";
import { AdminPublicationStatus, AdminResourceType, UpsertContentDto } from "./admin.dto.js";

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalized(item: Record<string, unknown>, type: AdminResourceType) {
  return {
    id: item.id,
    type,
    title: item.title ?? item.name ?? item.question,
    slug: item.slug ?? null,
    summary: item.summary ?? item.excerpt ?? item.description ?? item.answer,
    body: item.body ?? item.description ?? item.answer,
    category: item.category ?? null,
    audience: item.audience ?? null,
    location: item.location ?? null,
    startsAt: item.startsAt ?? null,
    accessUrl: item.accessUrl ?? null,
    status: item.status,
    version: item.version,
    updatedAt: item.updatedAt
  };
}

@ApiTags("admin-content")
@ApiBearerAuth()
@Controller("admin/content")
@UseGuards(OidcGuard, PermissionGuard)
export class AdminContentController {
  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  @Get(":type")
  @RequirePermission(permissions.contentRead)
  async list(@Param("type") rawType: string) {
    const type = this.type(rawType);
    let items: Record<string, unknown>[];
    switch (type) {
      case AdminResourceType.pages:
        items = await this.prisma.contentPage.findMany({ orderBy: { updatedAt: "desc" } });
        break;
      case AdminResourceType.news:
        items = await this.prisma.newsArticle.findMany({ orderBy: { updatedAt: "desc" } });
        break;
      case AdminResourceType.events:
        items = await this.prisma.event.findMany({ orderBy: { updatedAt: "desc" } });
        break;
      case AdminResourceType.resources:
        items = await this.prisma.digitalResource.findMany({ orderBy: { updatedAt: "desc" } });
        break;
      case AdminResourceType.services:
        items = await this.prisma.libraryService.findMany({ orderBy: { updatedAt: "desc" } });
        break;
      case AdminResourceType.faq:
        items = await this.prisma.faqEntry.findMany({ orderBy: { updatedAt: "desc" } });
        break;
    }
    return { data: items.map((item) => normalized(item, type)) };
  }

  @Post(":type")
  @RequirePermission(permissions.contentCreate)
  async create(
    @Param("type") rawType: string,
    @Body() dto: UpsertContentDto,
    @Req() request: AuthenticatedRequest
  ) {
    const type = this.type(rawType);
    const slug = dto.slug ?? slugify(dto.title);
    const publishedAt = dto.status === AdminPublicationStatus.PUBLISHED ? new Date() : null;
    let item: Record<string, unknown>;
    switch (type) {
      case AdminResourceType.pages:
        item = await this.prisma.contentPage.create({
          data: {
            title: dto.title,
            slug,
            summary: dto.summary,
            body: dto.body,
            status: dto.status,
            publishedAt
          }
        });
        break;
      case AdminResourceType.news:
        item = await this.prisma.newsArticle.create({
          data: {
            title: dto.title,
            slug,
            excerpt: dto.summary,
            body: dto.body,
            status: dto.status,
            publishedAt
          }
        });
        break;
      case AdminResourceType.events:
        if (!dto.startsAt) throw new BadRequestException("La fecha del evento es obligatoria");
        item = await this.prisma.event.create({
          data: {
            title: dto.title,
            slug,
            summary: dto.summary,
            body: dto.body,
            location: dto.location ?? "Por confirmar",
            startsAt: new Date(dto.startsAt),
            status: dto.status,
            publishedAt
          }
        });
        break;
      case AdminResourceType.resources:
        item = await this.prisma.digitalResource.create({
          data: {
            title: dto.title,
            slug,
            description: dto.body,
            category: dto.category ?? "General",
            accessUrl: dto.accessUrl ?? null,
            accessNote: dto.summary,
            status: dto.status,
            publishedAt
          }
        });
        break;
      case AdminResourceType.services:
        item = await this.prisma.libraryService.create({
          data: {
            name: dto.title,
            slug,
            summary: dto.summary,
            body: dto.body,
            audience: dto.audience ?? "Comunidad UAM",
            status: dto.status,
            publishedAt
          }
        });
        break;
      case AdminResourceType.faq:
        item = await this.prisma.faqEntry.create({
          data: {
            question: dto.title,
            answer: dto.body,
            category: dto.category ?? "General",
            status: dto.status,
            publishedAt
          }
        });
        break;
    }
    await this.audit(request, "create", type, String(item.id), { status: dto.status });
    return { data: normalized(item, type) };
  }

  @Patch(":type/:id")
  @RequirePermission(permissions.contentUpdate)
  async update(
    @Param("type") rawType: string,
    @Param("id") id: string,
    @Body() dto: UpsertContentDto,
    @Req() request: AuthenticatedRequest
  ) {
    if (!dto.version)
      throw new BadRequestException("La versión es obligatoria para evitar sobrescrituras");
    const type = this.type(rawType);
    const slug = dto.slug ?? slugify(dto.title);
    const publishedAt = dto.status === AdminPublicationStatus.PUBLISHED ? new Date() : null;
    let count = 0;
    switch (type) {
      case AdminResourceType.pages:
        count = (
          await this.prisma.contentPage.updateMany({
            where: { id, version: dto.version },
            data: {
              title: dto.title,
              slug,
              summary: dto.summary,
              body: dto.body,
              status: dto.status,
              publishedAt,
              version: { increment: 1 }
            }
          })
        ).count;
        break;
      case AdminResourceType.news:
        count = (
          await this.prisma.newsArticle.updateMany({
            where: { id, version: dto.version },
            data: {
              title: dto.title,
              slug,
              excerpt: dto.summary,
              body: dto.body,
              status: dto.status,
              publishedAt,
              version: { increment: 1 }
            }
          })
        ).count;
        break;
      case AdminResourceType.events:
        if (!dto.startsAt) throw new BadRequestException("La fecha del evento es obligatoria");
        count = (
          await this.prisma.event.updateMany({
            where: { id, version: dto.version },
            data: {
              title: dto.title,
              slug,
              summary: dto.summary,
              body: dto.body,
              location: dto.location ?? "Por confirmar",
              startsAt: new Date(dto.startsAt),
              status: dto.status,
              publishedAt,
              version: { increment: 1 }
            }
          })
        ).count;
        break;
      case AdminResourceType.resources:
        count = (
          await this.prisma.digitalResource.updateMany({
            where: { id, version: dto.version },
            data: {
              title: dto.title,
              slug,
              description: dto.body,
              category: dto.category ?? "General",
              accessUrl: dto.accessUrl ?? null,
              accessNote: dto.summary,
              status: dto.status,
              publishedAt,
              version: { increment: 1 }
            }
          })
        ).count;
        break;
      case AdminResourceType.services:
        count = (
          await this.prisma.libraryService.updateMany({
            where: { id, version: dto.version },
            data: {
              name: dto.title,
              slug,
              summary: dto.summary,
              body: dto.body,
              audience: dto.audience ?? "Comunidad UAM",
              status: dto.status,
              publishedAt,
              version: { increment: 1 }
            }
          })
        ).count;
        break;
      case AdminResourceType.faq:
        count = (
          await this.prisma.faqEntry.updateMany({
            where: { id, version: dto.version },
            data: {
              question: dto.title,
              answer: dto.body,
              category: dto.category ?? "General",
              status: dto.status,
              publishedAt,
              version: { increment: 1 }
            }
          })
        ).count;
        break;
    }
    if (!count)
      throw new ConflictException("El contenido cambió en otra sesión; recargá antes de guardar");
    await this.audit(request, "update", type, id, {
      status: dto.status,
      previousVersion: dto.version
    });
    return { data: { id, version: dto.version + 1 } };
  }

  @Delete(":type/:id")
  @RequirePermission(permissions.contentDelete)
  async remove(
    @Param("type") rawType: string,
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest
  ) {
    const type = this.type(rawType);
    try {
      switch (type) {
        case AdminResourceType.pages:
          await this.prisma.contentPage.delete({ where: { id } });
          break;
        case AdminResourceType.news:
          await this.prisma.newsArticle.delete({ where: { id } });
          break;
        case AdminResourceType.events:
          await this.prisma.event.delete({ where: { id } });
          break;
        case AdminResourceType.resources:
          await this.prisma.digitalResource.delete({ where: { id } });
          break;
        case AdminResourceType.services:
          await this.prisma.libraryService.delete({ where: { id } });
          break;
        case AdminResourceType.faq:
          await this.prisma.faqEntry.delete({ where: { id } });
          break;
      }
    } catch {
      throw new NotFoundException("Contenido no encontrado");
    }
    await this.audit(request, "delete", type, id);
    return { data: { id, deleted: true } };
  }

  private type(raw: string): AdminResourceType {
    if (!Object.values(AdminResourceType).includes(raw as AdminResourceType))
      throw new NotFoundException("Tipo de contenido no encontrado");
    return raw as AdminResourceType;
  }

  private async audit(
    request: AuthenticatedRequest,
    action: string,
    entityType: string,
    entityId: string,
    changes?: Record<string, string | number | boolean | null>
  ) {
    await this.prisma.auditEvent.create({
      data: {
        actorSubject: request.user?.subject ?? "unknown",
        action,
        entityType,
        entityId,
        correlationId: request.header("x-correlation-id") ?? null,
        ...(changes ? { changes } : {})
      }
    });
  }
}

@ApiTags("audit")
@ApiBearerAuth()
@Controller("admin/audit")
@UseGuards(OidcGuard, PermissionGuard)
export class AuditController {
  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  @Get()
  @RequirePermission(permissions.auditRead)
  async list() {
    return {
      data: await this.prisma.auditEvent.findMany({ orderBy: { createdAt: "desc" }, take: 100 })
    };
  }
}

@Module({
  controllers: [AdminContentController, AuditController],
  providers: [OidcGuard, PermissionGuard]
})
export class AdminModule {}

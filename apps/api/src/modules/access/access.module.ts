import {
  Controller,
  Get,
  Header,
  Inject,
  Module,
  NotFoundException,
  Param,
  Query,
  Req,
  ServiceUnavailableException,
  UseGuards
} from "@nestjs/common";
import { IsString, Matches, MaxLength } from "class-validator";
import type { PrismaClient } from "@biblioteca-uam/database";
import { PRISMA } from "../../database.module.js";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { permissions } from "@biblioteca-uam/auth";
import { thesisReadUrl } from "../../storage/r2.js";
import { findDemoThesis, thesisPreviewEnabled } from "@biblioteca-uam/contracts/thesis-preview";
import { inventoryPage, parseCollectionQuery } from "../collection/collection.js";
import {
  OidcGuard,
  PermissionGuard,
  RequirePermission,
  type AuthenticatedRequest
} from "../../common/oidc.guard.js";

export class AccessSlugDto {
  @IsString()
  @MaxLength(160)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;
}

function destination(value: string | null): string {
  try {
    const url = new URL(value ?? "");
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    /* A missing or invalid destination is not an available resource. */
  }
  throw new NotFoundException("Destino no disponible");
}

@ApiTags("access")
@ApiBearerAuth()
@Controller("access")
@UseGuards(OidcGuard, PermissionGuard)
export class AccessController {
  constructor(@Inject(PRISMA) private readonly prisma: PrismaClient) {}

  @Get("preview-theses/:slug")
  @Header("Cache-Control", "private, no-store")
  @RequirePermission(permissions.portalAccess)
  @ApiOperation({ summary: "Documento común de muestra, solo en desarrollo explícito" })
  async previewThesis(@Param() { slug }: AccessSlugDto) {
    if (!thesisPreviewEnabled() || !findDemoThesis(slug)) throw new NotFoundException();
    const key = process.env.THESIS_PREVIEW_DOCUMENT_KEY;
    if (!key?.startsWith("theses/preview/"))
      throw new ServiceUnavailableException("Documento de muestra no configurado");
    try {
      return { data: { destination: await thesisReadUrl(key, "documento-ficticio-de-muestra") } };
    } catch {
      throw new ServiceUnavailableException("Documento de muestra no disponible");
    }
  }

  @Get("theses/:slug")
  @Header("Cache-Control", "private, no-store")
  @RequirePermission(permissions.portalAccess)
  @ApiOperation({ summary: "Acceso temporal a un PDF privado de tesis publicada" })
  async thesisDocument(@Param() { slug }: AccessSlugDto) {
    const thesis = await this.prisma.thesisReference.findFirst({
      where: { slug, status: "PUBLISHED", isDevelopmentSeed: false },
      select: { documentKey: true, slug: true }
    });
    if (!thesis?.documentKey) throw new NotFoundException("Documento no disponible");
    try {
      return { data: { destination: await thesisReadUrl(thesis.documentKey, thesis.slug) } };
    } catch (error: unknown) {
      // Never return/log SDK errors: these may contain signatures or storage details.
      if (error instanceof Error && ["NotFound", "NoSuchKey"].includes(error.name)) {
        throw new NotFoundException("Documento no disponible");
      }
      throw new ServiceUnavailableException("El documento no está disponible temporalmente");
    }
  }

  @Get("resources/:slug")
  @RequirePermission(permissions.portalAccess)
  async resource(@Param() { slug }: AccessSlugDto) {
    const item = await this.prisma.digitalResource.findFirst({
      where: { slug, status: "PUBLISHED", isDevelopmentSeed: false }
    });
    if (!item || item.accessPolicy !== "INSTITUTIONAL") throw new NotFoundException();
    return { data: { destination: destination(item.accessUrl) } };
  }

  @Get("session")
  @ApiOperation({ summary: "Comprueba identidad y permiso explícito del token OIDC" })
  @RequirePermission(permissions.portalAccess)
  session(@Req() request: AuthenticatedRequest) {
    return { data: { subject: request.user!.subject } };
  }

  @Get("thesis-inventory")
  @Header("Cache-Control", "private, no-store")
  @RequirePermission(permissions.thesisInventoryRead)
  @ApiOperation({ summary: "Comprueba el permiso explícito de lectura del inventario de tesis" })
  inventory(@Req() request: AuthenticatedRequest) {
    return { data: { subject: request.user!.subject } };
  }

  @Get("collection-inventory")
  @Header("Cache-Control", "private, no-store")
  @RequirePermission(permissions.thesisInventoryRead)
  async collectionInventory(@Req() request: AuthenticatedRequest, @Query() query: unknown) {
    if (
      process.env.APP_ENV !== "development" ||
      process.env.NODE_ENV === "production" ||
      process.env.BACKOFFICE_PREVIEW_ENABLED !== "true"
    ) {
      throw new NotFoundException();
    }
    return {
      data: await inventoryPage(this.prisma, parseCollectionQuery(query), request.user!.subject)
    };
  }
}

// Identity is distinct from resource authorization: a user denied a collection may still
// view their own profile. No role or permission is inferred from account attributes.
@ApiTags("access")
@ApiBearerAuth()
@Controller("access")
@UseGuards(OidcGuard)
export class IdentityController {
  @Get("identity")
  @ApiOperation({ summary: "Valida el token para consultar la propia sesión" })
  identity(@Req() request: AuthenticatedRequest) {
    return { data: { subject: request.user!.subject } };
  }
}

@Module({
  controllers: [AccessController, IdentityController],
  providers: [OidcGuard, PermissionGuard]
})
export class AccessModule {}

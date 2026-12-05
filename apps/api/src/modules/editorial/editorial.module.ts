import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Header,
  Injectable,
  Inject,
  Module,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  type CanActivate,
  type ExecutionContext
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { hasPermission, permissions } from "@biblioteca-uam/auth";
import {
  editorialActionSchema,
  editorialEditSchema,
  editorialListQuerySchema,
  editorialMetadataSchema,
  editorialPdfMaxBytes,
  editorialVersionSchema
} from "@biblioteca-uam/contracts";
import {
  OidcGuard,
  PermissionGuard,
  RequirePermission,
  type AuthenticatedRequest
} from "../../common/oidc.guard.js";
import { EditorialService, type UploadedPdf } from "./editorial.service.js";
import { transitions } from "./editorial-rules.js";

function capabilities(user: NonNullable<AuthenticatedRequest["user"]>) {
  return {
    edit: hasPermission(user.permissions, permissions.editorialEdit),
    review: hasPermission(user.permissions, permissions.editorialReview),
    publish: hasPermission(user.permissions, permissions.editorialPublish)
  };
}

@Injectable()
class EditorialLocalGuard implements CanActivate {
  canActivate() {
    if (
      process.env.APP_ENV !== "development" ||
      process.env.NODE_ENV === "production" ||
      process.env.BACKOFFICE_PREVIEW_ENABLED !== "true" ||
      process.env.BIBLIOUAM_EDITORIAL_ENABLED !== "true"
    )
      throw new NotFoundException();
    return true;
  }
}

@Injectable()
class EditorialStaffGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const user = context.switchToHttp().getRequest<AuthenticatedRequest>().user;
    if (
      !user ||
      !hasPermission(user.permissions, permissions.thesisInventoryRead) ||
      !Object.values(capabilities(user)).some(Boolean)
    )
      throw new ForbiddenException("Esta cuenta no tiene permisos editoriales");
    return true;
  }
}

function parse<T>(
  schema: { safeParse(value: unknown): { success: true; data: T } | { success: false } },
  value: unknown
): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new BadRequestException("Revisá los campos y el formato de la ficha");
  return result.data;
}

const uuid = new ParseUUIDPipe({ version: "4" });

@Controller("editorial")
@UseGuards(EditorialLocalGuard, OidcGuard, EditorialStaffGuard, PermissionGuard)
export class EditorialController {
  constructor(@Inject(EditorialService) private readonly editorial: EditorialService) {}

  @Get()
  @Header("Cache-Control", "private, no-store")
  async list(@Query() query: unknown, @Req() req: AuthenticatedRequest) {
    return {
      data: {
        ...(await this.editorial.list(parse(editorialListQuerySchema, query))),
        subject: req.user!.subject,
        capabilities: capabilities(req.user!)
      }
    };
  }

  @Get(":id")
  @Header("Cache-Control", "private, no-store")
  async detail(@Param("id", uuid) id: string) {
    return { data: await this.editorial.detail(id) };
  }

  @Post()
  @RequirePermission(permissions.editorialEdit)
  async create(@Body() body: unknown, @Req() req: AuthenticatedRequest) {
    return {
      data: {
        id: await this.editorial.create(parse(editorialMetadataSchema, body), req.user!.subject)
      }
    };
  }

  @Patch(":id")
  @RequirePermission(permissions.editorialEdit)
  async edit(
    @Param("id", uuid) id: string,
    @Body() body: unknown,
    @Req() req: AuthenticatedRequest
  ) {
    const { version, metadata } = parse(editorialEditSchema, body);
    await this.editorial.edit(id, version, metadata, req.user!.subject);
    return { data: { id } };
  }

  @Post(":id/document")
  @RequirePermission(permissions.editorialEdit)
  @UseInterceptors(
    FileInterceptor("document", {
      limits: { fileSize: editorialPdfMaxBytes, files: 1, fields: 1, parts: 3 }
    })
  )
  async upload(
    @Param("id", uuid) id: string,
    @Body("version") version: unknown,
    @UploadedFile() file: UploadedPdf | undefined,
    @Req() req: AuthenticatedRequest
  ) {
    await this.editorial.upload(
      id,
      parse(editorialVersionSchema, version),
      file,
      req.user!.subject
    );
    return { data: { id } };
  }

  @Get(":id/document")
  @Header("Cache-Control", "private, no-store")
  @Header("Content-Security-Policy", "sandbox")
  download(@Param("id", uuid) id: string) {
    return this.editorial.download(id);
  }

  @Post(":id/transition")
  async transition(
    @Param("id", uuid) id: string,
    @Body() body: unknown,
    @Req() req: AuthenticatedRequest
  ) {
    const { action, version, note } = parse(editorialActionSchema, body);
    if (!hasPermission(req.user!.permissions, transitions[action].permission))
      throw new ForbiddenException("No tenés permiso para realizar esta acción");
    await this.editorial.transition(id, version, action, note, req.user!.subject);
    return { data: { id } };
  }
}

@Module({
  controllers: [EditorialController],
  providers: [
    EditorialService,
    EditorialLocalGuard,
    EditorialStaffGuard,
    OidcGuard,
    PermissionGuard
  ]
})
export class EditorialModule {}

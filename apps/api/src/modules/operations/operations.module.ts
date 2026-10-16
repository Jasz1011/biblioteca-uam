import { Controller, Get, Module, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { permissions } from "@biblioteca-uam/auth";
import { OidcGuard, PermissionGuard, RequirePermission } from "../../common/oidc.guard.js";
import { OperationsPaginationDto } from "./operations.dto.js";
import { AdminOperationsService } from "./operations.service.js";

@ApiTags("admin-operations")
@ApiBearerAuth()
@Controller("admin/operations")
@UseGuards(OidcGuard, PermissionGuard)
@RequirePermission(permissions.operationsRead)
export class AdminOperationsController {
  constructor(private readonly operations: AdminOperationsService) {}

  @Get("overview")
  @ApiOperation({ summary: "Resumen operativo protegido de la biblioteca" })
  overview() {
    return this.operations.overview();
  }

  @Get("visits")
  @ApiOperation({ summary: "Registro protegido de visitas físicas" })
  visits(@Query() pagination: OperationsPaginationDto) {
    return this.operations.visits(pagination);
  }

  @Get("digital-access")
  @ApiOperation({ summary: "Actividad digital observable por el portal" })
  digitalAccess(@Query() pagination: OperationsPaginationDto) {
    return this.operations.digitalAccess(pagination);
  }

  @Get("circulation-requests")
  @ApiOperation({
    summary: "Estado de la futura integración de solicitudes administradas en Koha"
  })
  circulationRequests() {
    return this.operations.circulationRequests();
  }

  @Get("kiosks")
  @ApiOperation({ summary: "Estado protegido de dispositivos de recepción" })
  kiosks() {
    return this.operations.kiosks();
  }
}

@Module({
  controllers: [AdminOperationsController],
  providers: [AdminOperationsService, OidcGuard, PermissionGuard]
})
export class AdminOperationsModule {}

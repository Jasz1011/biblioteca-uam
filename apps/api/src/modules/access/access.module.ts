import { Controller, Get, Module, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { permissions } from "@biblioteca-uam/auth";
import {
  OidcGuard,
  PermissionGuard,
  RequirePermission,
  type AuthenticatedRequest
} from "../../common/oidc.guard.js";

@ApiTags("access")
@ApiBearerAuth()
@Controller("access")
@UseGuards(OidcGuard, PermissionGuard)
export class AccessController {
  @Get("session")
  @ApiOperation({ summary: "Comprueba identidad y permiso explícito del token OIDC" })
  @RequirePermission(permissions.portalAccess)
  session(@Req() request: AuthenticatedRequest) {
    return { data: { subject: request.user!.subject } };
  }
}

@Module({
  controllers: [AccessController],
  providers: [OidcGuard, PermissionGuard]
})
export class AccessModule {}

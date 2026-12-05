import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  SetMetadata,
  UnauthorizedException
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { hasPermission, type Permission } from "@biblioteca-uam/auth";

const REQUIRED_PERMISSION = "required-permission";

export const RequirePermission = (permission: Permission) =>
  SetMetadata(REQUIRED_PERMISSION, permission);

export interface AuthenticatedRequest extends Request {
  user?: { subject: string; permissions: string[] };
}

@Injectable()
export class OidcGuard implements CanActivate {
  private readonly issuer =
    process.env.OIDC_ISSUER ?? "http://localhost:8080/realms/biblioteca-uam";
  private readonly jwksIssuer = process.env.OIDC_INTERNAL_ISSUER ?? this.issuer;
  private readonly audience = process.env.OIDC_API_AUDIENCE ?? "biblioteca-api";
  private readonly jwks = createRemoteJWKSet(
    new URL(`${this.jwksIssuer.replace(/\/$/, "")}/protocol/openid-connect/certs`)
  );

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.header("authorization");
    if (!authorization?.startsWith("Bearer ")) throw new UnauthorizedException();

    try {
      const { payload } = await jwtVerify(authorization.slice(7), this.jwks, {
        issuer: this.issuer,
        audience: this.audience,
        requiredClaims: ["sub", "exp", "iat"]
      });
      const scopePermissions = typeof payload.scope === "string" ? payload.scope.split(" ") : [];
      const claimPermissions = Array.isArray(payload.permissions)
        ? payload.permissions.filter(
            (permission): permission is string => typeof permission === "string"
          )
        : [];
      if (!payload.sub) throw new UnauthorizedException();
      request.user = {
        subject: payload.sub,
        permissions: [
          ...new Set([
            ...scopePermissions.filter(
              (permission) => !permission.startsWith("bibliouam:editorial:")
            ),
            ...claimPermissions
          ])
        ]
      };
      return true;
    } catch (error: unknown) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException("La sesión no es válida o expiró");
    }
  }
}

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Permission | undefined>(REQUIRED_PERMISSION, [
      context.getHandler(),
      context.getClass()
    ]);
    if (!required) return true;
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.user || !hasPermission(request.user.permissions, required)) {
      throw new ForbiddenException("No tenés permiso para realizar esta acción");
    }
    return true;
  }
}

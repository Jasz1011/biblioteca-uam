import { NextResponse } from "next/server";
import { accessFailureState } from "@/lib/access-authorization";
import { getSession, publicSiteOrigin } from "@/lib/auth";

export function portalUrl(path: string): URL {
  return new URL(path, publicSiteOrigin());
}

export function internalApiUrl(path: string): string {
  const base =
    process.env.API_INTERNAL_URL ?? process.env.API_PUBLIC_URL ?? "http://localhost:4000/api/v1";
  return `${base.replace(/\/$/, "")}${path}`;
}

function accessStateUrl(state: string, returnTo: string): URL {
  const target = portalUrl(`/acceso?estado=${state}`);
  target.searchParams.set("returnTo", returnTo);
  return target;
}

export async function requirePortalAccess(returnTo: string): Promise<NextResponse | null> {
  let session;
  try {
    session = await getSession();
  } catch {
    return NextResponse.redirect(accessStateUrl("servicio-no-disponible", returnTo));
  }
  if (!session) {
    const login = portalUrl("/api/auth/login");
    login.searchParams.set("returnTo", returnTo);
    return NextResponse.redirect(login);
  }

  let authorization: Response;
  try {
    authorization = await fetch(internalApiUrl("/access/session"), {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000)
    });
  } catch (error: unknown) {
    console.error(
      JSON.stringify({
        level: "error",
        event: "portal_access_check_failed",
        cause: error instanceof Error ? error.message : "unknown_error"
      })
    );
    return NextResponse.redirect(accessStateUrl("servicio-no-disponible", returnTo));
  }

  const failureState = accessFailureState(authorization.status);
  if (failureState) return NextResponse.redirect(accessStateUrl(failureState, returnTo));
  try {
    const body = (await authorization.json()) as { data?: { subject?: string } };
    if (body.data?.subject === session.sub) return null;
  } catch {
    // A malformed success response must never authorize a redirect.
  }
  return NextResponse.redirect(accessStateUrl("servicio-no-disponible", returnTo));
}

import { NextResponse, type NextRequest } from "next/server";
import { getSession, publicSiteOrigin } from "@/lib/auth";
import { subscriptionDatabases } from "@/lib/official-content";

export const dynamic = "force-dynamic";

function portalUrl(path: string): URL {
  return new URL(path, publicSiteOrigin());
}

function apiUrl(path: string): string {
  const base =
    process.env.API_INTERNAL_URL ?? process.env.API_PUBLIC_URL ?? "http://localhost:4000/api/v1";
  return `${base.replace(/\/$/, "")}${path}`;
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const resource = subscriptionDatabases.find((database) => database.id === id);
  if (!resource) {
    return NextResponse.redirect(portalUrl("/acceso?estado=recurso-no-encontrado"));
  }

  const returnTo = `/api/access/resources/${encodeURIComponent(resource.id)}`;
  const session = await getSession();
  if (!session) {
    const login = portalUrl("/api/auth/login");
    login.searchParams.set("returnTo", returnTo);
    return NextResponse.redirect(login);
  }

  let authorization: Response;
  try {
    authorization = await fetch(apiUrl("/access/session"), {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000)
    });
  } catch {
    return NextResponse.redirect(portalUrl("/acceso?estado=servicio-no-disponible"));
  }

  if (authorization.status === 401) {
    const login = portalUrl("/api/auth/login");
    login.searchParams.set("returnTo", returnTo);
    return NextResponse.redirect(login);
  }
  if (authorization.status === 403) {
    return NextResponse.redirect(portalUrl("/acceso?estado=sin-permiso"));
  }
  if (!authorization.ok) {
    return NextResponse.redirect(portalUrl("/acceso?estado=servicio-no-disponible"));
  }

  return NextResponse.redirect(resource.href);
}

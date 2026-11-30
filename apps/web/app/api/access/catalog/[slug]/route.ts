import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { internalApiUrl, portalUrl, requirePortalAccess } from "@/lib/access-gateway";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const returnTo = `/api/access/catalog/${encodeURIComponent(slug)}`;
  const denied = await requirePortalAccess(returnTo);
  if (denied) return denied;
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.redirect(
        portalUrl(`/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`)
      );
    const response = await fetch(internalApiUrl(`/access/resources/${encodeURIComponent(slug)}`), {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) {
      const state =
        response.status === 403
          ? "sin-permiso"
          : response.status === 401
            ? "sesion-expirada"
            : response.status === 404
              ? "recurso-no-encontrado"
              : "servicio-no-disponible";
      return NextResponse.redirect(
        portalUrl(`/acceso?estado=${state}&returnTo=${encodeURIComponent(returnTo)}`)
      );
    }
    const body = (await response.json()) as { data?: { destination?: string } };
    const target = new URL(body.data?.destination ?? "");
    if (target.protocol !== "https:" || target.username || target.password)
      throw new Error("invalid_destination");
    return NextResponse.redirect(target);
  } catch {
    return NextResponse.redirect(
      portalUrl(`/acceso?estado=servicio-no-disponible&returnTo=${encodeURIComponent(returnTo)}`)
    );
  }
}

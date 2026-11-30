import { NextResponse, type NextRequest } from "next/server";
import { portalUrl, requirePortalAccess } from "@/lib/access-gateway";
import { subscriptionDatabases } from "@/lib/official-content";

export const dynamic = "force-dynamic";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const resource = subscriptionDatabases.find((database) => database.id === id);
  if (!resource) {
    return NextResponse.redirect(portalUrl("/acceso?estado=recurso-no-encontrado"));
  }

  const returnTo = `/api/access/resources/${encodeURIComponent(resource.id)}`;
  const denied = await requirePortalAccess(returnTo);
  if (denied) return denied;

  return NextResponse.redirect(resource.href);
}

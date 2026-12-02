import { NextResponse, type NextRequest } from "next/server";
import { ApiClientError } from "@biblioteca-uam/contracts";
import { apiData } from "@/lib/api";
import { internalApiUrl, portalUrl, requirePortalAccess } from "@/lib/access-gateway";
import { accessFailureState } from "@/lib/access-authorization";
import { getSession } from "@/lib/auth";
import { authorizedRepositoryUrl } from "@/lib/external-destination";
import { repositoryUrl } from "@/lib/official-content";
import type { Thesis } from "@/lib/types";
import { findDemoThesis, thesisPreviewEnabled } from "@/lib/demo-theses";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const returnTo = `/api/access/theses/${encodeURIComponent(slug)}`;
  const denied = await requirePortalAccess(returnTo);
  if (denied) return denied;

  let thesis: Thesis;
  const preview = thesisPreviewEnabled() ? findDemoThesis(slug) : undefined;
  try {
    thesis = preview
      ? { ...preview, hasStoredDocument: true }
      : await apiData<Thesis>(`/collection/${encodeURIComponent(slug)}`);
  } catch (error: unknown) {
    const state =
      error instanceof ApiClientError && error.status === 404
        ? "recurso-no-encontrado"
        : "servicio-no-disponible";
    const failure = portalUrl(`/acceso?estado=${state}`);
    failure.searchParams.set("returnTo", returnTo);
    return NextResponse.redirect(failure);
  }

  if (thesis.isDevelopmentSeed) {
    return NextResponse.redirect(portalUrl("/acceso?estado=recurso-no-encontrado"));
  }

  if (thesis.hasStoredDocument) {
    try {
      const session = await getSession();
      if (!session) throw new Error("Session expired");
      const path = preview ? "preview-theses" : "theses";
      const response = await fetch(internalApiUrl(`/access/${path}/${encodeURIComponent(slug)}`), {
        headers: { Authorization: `Bearer ${session.accessToken}` },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(8_000)
      });
      if (!response.ok) {
        const state =
          response.status === 404
            ? "recurso-no-encontrado"
            : (accessFailureState(response.status) ?? "servicio-no-disponible");
        const failure = portalUrl(`/acceso?estado=${state}`);
        failure.searchParams.set("returnTo", returnTo);
        return NextResponse.redirect(failure);
      }
      const body = (await response.json()) as { data?: { destination?: string } };
      const target = new URL(body.data?.destination ?? "");
      if (
        target.protocol !== "https:" ||
        target.username ||
        target.password ||
        target.port ||
        !/^[a-z0-9-]+\.[a-f0-9]{32}(\.(eu|us|fedramp))?\.r2\.cloudflarestorage\.com$/.test(
          target.hostname
        ) ||
        target.searchParams.get("X-Amz-Expires") !== "60" ||
        !target.searchParams.has("X-Amz-Signature")
      ) {
        throw new Error("Invalid storage destination");
      }
      const redirect = NextResponse.redirect(target);
      redirect.headers.set("Cache-Control", "private, no-store");
      redirect.headers.set("Referrer-Policy", "no-referrer");
      return redirect;
    } catch {
      const failure = portalUrl("/acceso?estado=servicio-no-disponible");
      failure.searchParams.set("returnTo", returnTo);
      return NextResponse.redirect(failure);
    }
  }

  const destination = authorizedRepositoryUrl(thesis.sourceUrl, repositoryUrl);
  if (!destination) {
    return NextResponse.redirect(portalUrl("/acceso?estado=recurso-no-encontrado"));
  }

  return NextResponse.redirect(destination);
}

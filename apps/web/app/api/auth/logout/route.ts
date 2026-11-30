import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { deleteSession, publicIssuer, publicSiteOrigin, SESSION_COOKIE } from "@/lib/auth";
import { TRANSACTION_COOKIE } from "@/lib/auth";
import { sameOriginMutation } from "@/lib/session-policy";

export async function GET() {
  // Opening or prefetching a link must not mutate the session.
  return NextResponse.redirect(new URL("/perfil", publicSiteOrigin()));
}

export async function POST(request: Request) {
  if (!sameOriginMutation(request, publicSiteOrigin())) {
    return NextResponse.json(
      { message: "Solicitud de cierre de sesión no permitida" },
      { status: 403 }
    );
  }
  const store = await cookies();
  try {
    await deleteSession(store.get(SESSION_COOKIE)?.value);
  } catch {
    return NextResponse.redirect(
      new URL("/acceso?estado=servicio-no-disponible&returnTo=/perfil", publicSiteOrigin()),
      303
    );
  }
  store.delete(SESSION_COOKIE);
  store.delete(TRANSACTION_COOKIE);
  const logout = new URL(`${publicIssuer()}/protocol/openid-connect/logout`);
  logout.searchParams.set("client_id", process.env.OIDC_CLIENT_ID ?? "biblioteca-web");
  logout.searchParams.set("post_logout_redirect_uri", publicSiteOrigin());
  return NextResponse.redirect(logout, { status: 303, headers: { "Cache-Control": "no-store" } });
}

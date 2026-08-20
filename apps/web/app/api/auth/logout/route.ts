import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { deleteSession, publicIssuer, publicSiteOrigin, SESSION_COOKIE } from "@/lib/auth";

export async function GET() {
  const store = await cookies();
  await deleteSession(store.get(SESSION_COOKIE)?.value);
  store.delete(SESSION_COOKIE);
  const logout = new URL(`${publicIssuer()}/protocol/openid-connect/logout`);
  logout.searchParams.set("client_id", process.env.OIDC_CLIENT_ID ?? "biblioteca-web");
  logout.searchParams.set("post_logout_redirect_uri", publicSiteOrigin());
  return NextResponse.redirect(logout);
}

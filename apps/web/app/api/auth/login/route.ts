import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  encryptCookie,
  oidcScopes,
  pkceChallenge,
  publicIssuer,
  publicSiteOrigin,
  randomUrlSafe,
  registerTransaction,
  safeReturnTo,
  TRANSACTION_COOKIE,
  useSecureCookies
} from "@/lib/auth";

export async function GET(request: NextRequest) {
  const siteOrigin = publicSiteOrigin();
  const returnTo = safeReturnTo(request.nextUrl.searchParams.get("returnTo"), siteOrigin);
  try {
    const state = randomUrlSafe();
    const nonce = randomUrlSafe();
    const verifier = randomUrlSafe(48);
    await registerTransaction({ state, nonce, verifier, returnTo });
    const transaction = await encryptCookie({ state }, "10m");
    const store = await cookies();
    store.set(TRANSACTION_COOKIE, transaction, {
      httpOnly: true,
      sameSite: "lax",
      secure: useSecureCookies(),
      path: "/",
      maxAge: 600
    });

    const authorization = new URL(`${publicIssuer()}/protocol/openid-connect/auth`);
    authorization.searchParams.set("client_id", process.env.OIDC_CLIENT_ID ?? "biblioteca-web");
    authorization.searchParams.set(
      "redirect_uri",
      process.env.OIDC_REDIRECT_URI ?? `${siteOrigin}/api/auth/callback`
    );
    authorization.searchParams.set("response_type", "code");
    authorization.searchParams.set("scope", oidcScopes());
    authorization.searchParams.set("state", state);
    authorization.searchParams.set("nonce", nonce);
    authorization.searchParams.set("code_challenge", pkceChallenge(verifier));
    authorization.searchParams.set("code_challenge_method", "S256");
    return NextResponse.redirect(authorization);
  } catch (error: unknown) {
    console.error(
      JSON.stringify({
        level: "error",
        event: "oidc_login_initialization_failed",
        cause: error instanceof Error ? error.message : "unknown_error"
      })
    );
    const failure = new URL("/acceso?estado=configuracion", siteOrigin);
    failure.searchParams.set("returnTo", returnTo);
    return NextResponse.redirect(failure);
  }
}

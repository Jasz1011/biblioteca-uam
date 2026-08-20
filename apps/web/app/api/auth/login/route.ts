import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  encryptCookie,
  pkceChallenge,
  publicIssuer,
  publicSiteOrigin,
  randomUrlSafe,
  TRANSACTION_COOKIE,
  useSecureCookies
} from "@/lib/auth";

export async function GET(request: NextRequest) {
  const state = randomUrlSafe();
  const nonce = randomUrlSafe();
  const verifier = randomUrlSafe(48);
  const requestedReturn = request.nextUrl.searchParams.get("returnTo") ?? "/admin";
  const returnTo =
    requestedReturn.startsWith("/") && !requestedReturn.startsWith("//")
      ? requestedReturn
      : "/admin";
  const transaction = await encryptCookie({ state, nonce, verifier, returnTo }, "10m");
  const store = await cookies();
  store.set(TRANSACTION_COOKIE, transaction, {
    httpOnly: true,
    sameSite: "lax",
    secure: useSecureCookies(),
    path: "/api/auth",
    maxAge: 600
  });

  const authorization = new URL(`${publicIssuer()}/protocol/openid-connect/auth`);
  authorization.searchParams.set("client_id", process.env.OIDC_CLIENT_ID ?? "biblioteca-web");
  authorization.searchParams.set(
    "redirect_uri",
    process.env.OIDC_REDIRECT_URI ?? `${publicSiteOrigin()}/api/auth/callback`
  );
  authorization.searchParams.set("response_type", "code");
  authorization.searchParams.set("scope", "openid profile email");
  authorization.searchParams.set("state", state);
  authorization.searchParams.set("nonce", nonce);
  authorization.searchParams.set("code_challenge", pkceChallenge(verifier));
  authorization.searchParams.set("code_challenge_method", "S256");
  return NextResponse.redirect(authorization);
}

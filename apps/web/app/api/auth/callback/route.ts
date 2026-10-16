import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import {
  createSessionCookie,
  decryptCookie,
  internalIssuer,
  publicIssuer,
  publicSiteOrigin,
  SESSION_COOKIE,
  TRANSACTION_COOKIE,
  type OidcTransaction,
  useSecureCookies
} from "@/lib/auth";

interface TokenResponse {
  access_token?: string;
  id_token?: string;
  expires_in?: number;
}

export async function GET(request: NextRequest) {
  const siteOrigin = publicSiteOrigin();
  const store = await cookies();
  const transaction = await decryptCookie<OidcTransaction>(store.get(TRANSACTION_COOKIE)?.value);
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  if (!transaction || !code || !state || state !== transaction.state) {
    return NextResponse.redirect(new URL("/acceso?estado=transaccion-invalida", siteOrigin));
  }

  const redirectUri = process.env.OIDC_REDIRECT_URI ?? `${siteOrigin}/api/auth/callback`;
  let tokenResponse: Response;
  try {
    tokenResponse = await fetch(`${internalIssuer()}/protocol/openid-connect/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: process.env.OIDC_CLIENT_ID ?? "biblioteca-web",
        code,
        redirect_uri: redirectUri,
        code_verifier: transaction.verifier
      }),
      signal: AbortSignal.timeout(8_000)
    });
  } catch {
    return NextResponse.redirect(new URL("/acceso?estado=servicio-no-disponible", siteOrigin));
  }

  if (!tokenResponse.ok) {
    return NextResponse.redirect(new URL("/acceso?estado=identidad-invalida", siteOrigin));
  }
  const tokens = (await tokenResponse.json()) as TokenResponse;
  if (!tokens.access_token || !tokens.id_token) {
    return NextResponse.redirect(new URL("/acceso?estado=identidad-invalida", siteOrigin));
  }

  const jwks = createRemoteJWKSet(new URL(`${internalIssuer()}/protocol/openid-connect/certs`));
  try {
    const { payload: identity } = await jwtVerify(tokens.id_token, jwks, {
      issuer: publicIssuer(),
      audience: process.env.OIDC_CLIENT_ID ?? "biblioteca-web"
    });
    const { payload: authorization } = await jwtVerify(tokens.access_token, jwks, {
      issuer: publicIssuer(),
      audience: process.env.OIDC_API_AUDIENCE ?? "biblioteca-api"
    });
    if (identity.nonce !== transaction.nonce || !identity.sub) throw new Error("invalid_nonce");
    if (authorization.sub !== identity.sub) throw new Error("subject_mismatch");
    const permissions =
      typeof authorization.scope === "string" ? authorization.scope.split(" ") : [];
    const expiresIn = Math.min(tokens.expires_in ?? 300, 3_600);
    const session = await createSessionCookie(
      {
        sub: identity.sub,
        accessToken: tokens.access_token,
        name: typeof identity.name === "string" ? identity.name : "Usuario UAM",
        ...(typeof identity.email === "string" ? { email: identity.email } : {}),
        permissions
      },
      Math.max(60, expiresIn - 15)
    );
    store.set(SESSION_COOKIE, session, {
      httpOnly: true,
      sameSite: "lax",
      secure: useSecureCookies(),
      path: "/",
      maxAge: expiresIn - 15
    });
    store.delete(TRANSACTION_COOKIE);
    return NextResponse.redirect(new URL(transaction.returnTo, siteOrigin));
  } catch {
    return NextResponse.redirect(new URL("/acceso?estado=identidad-invalida", siteOrigin));
  }
}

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
  const providerError = request.nextUrl.searchParams.get("error");
  if (!transaction || !state || state !== transaction.state) {
    console.error(
      JSON.stringify({
        level: "error",
        event: "oidc_callback_rejected",
        reason: !transaction ? "missing_or_invalid_transaction" : "state_mismatch"
      })
    );
    return NextResponse.redirect(new URL("/acceso?estado=transaccion-invalida", siteOrigin));
  }
  if (providerError) {
    store.delete(TRANSACTION_COOKIE);
    console.error(
      JSON.stringify({
        level: "error",
        event: "oidc_provider_rejected_authorization",
        providerError
      })
    );
    const status = ["invalid_request", "invalid_scope", "unauthorized_client"].includes(
      providerError
    )
      ? "configuracion"
      : "identidad-invalida";
    return NextResponse.redirect(new URL(`/acceso?estado=${status}`, siteOrigin));
  }
  if (!code) {
    store.delete(TRANSACTION_COOKIE);
    console.error(
      JSON.stringify({
        level: "error",
        event: "oidc_callback_rejected",
        reason: "missing_authorization_code"
      })
    );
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
  } catch (error: unknown) {
    store.delete(TRANSACTION_COOKIE);
    console.error(
      JSON.stringify({
        level: "error",
        event: "oidc_token_exchange_failed",
        cause: error instanceof Error ? error.message : "unknown_error"
      })
    );
    return NextResponse.redirect(new URL("/acceso?estado=servicio-no-disponible", siteOrigin));
  }

  if (!tokenResponse.ok) {
    store.delete(TRANSACTION_COOKIE);
    let tokenError = "unknown_error";
    try {
      const body = (await tokenResponse.json()) as { error?: unknown };
      if (typeof body.error === "string") tokenError = body.error;
    } catch {
      // The HTTP status is sufficient when the provider does not return JSON.
    }
    console.error(
      JSON.stringify({
        level: "error",
        event: "oidc_token_exchange_rejected",
        status: tokenResponse.status,
        providerError: tokenError
      })
    );
    return NextResponse.redirect(new URL("/acceso?estado=identidad-invalida", siteOrigin));
  }
  const tokens = (await tokenResponse.json()) as TokenResponse;
  if (!tokens.access_token || !tokens.id_token) {
    store.delete(TRANSACTION_COOKIE);
    console.error(
      JSON.stringify({
        level: "error",
        event: "oidc_token_response_incomplete",
        hasAccessToken: Boolean(tokens.access_token),
        hasIdToken: Boolean(tokens.id_token)
      })
    );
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
        name:
          typeof identity.name === "string"
            ? identity.name
            : typeof identity.preferred_username === "string"
              ? identity.preferred_username
              : "Usuario UAM",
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
  } catch (error: unknown) {
    store.delete(TRANSACTION_COOKIE);
    console.error(
      JSON.stringify({
        level: "error",
        event: "oidc_identity_validation_failed",
        cause: error instanceof Error ? error.message : "unknown_error"
      })
    );
    return NextResponse.redirect(new URL("/acceso?estado=identidad-invalida", siteOrigin));
  }
}

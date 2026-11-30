import type { JWTPayload } from "jose";

/** Never extend a session beyond either verified token, or the configured one-hour cap. */
export function sessionLifetime(
  identity: JWTPayload,
  access: JWTPayload,
  now = Date.now() / 1000
): number {
  if (!Number.isFinite(identity.exp) || !Number.isFinite(access.exp))
    throw new Error("missing_token_expiration");
  const ttl = Math.floor(Math.min(identity.exp!, access.exp!, now + 3600) - now - 15);
  if (ttl < 1) throw new Error("token_already_expiring");
  return ttl;
}

export function sameOriginMutation(request: Request, siteOrigin: string): boolean {
  return (
    request.headers.get("origin") === new URL(siteOrigin).origin &&
    request.headers.get("sec-fetch-site") !== "cross-site"
  );
}

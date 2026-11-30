import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { EncryptJWT, jwtDecrypt, type JWTPayload } from "jose";
import Redis from "ioredis";

export const SESSION_COOKIE = "uam_library_session";
export const TRANSACTION_COOKIE = "uam_library_oidc";

export interface SessionPayload extends JWTPayload {
  sub: string;
  accessToken: string;
  name: string;
  email?: string;
  username?: string;
  expiresAt: number;
  permissions: string[];
}

interface SessionReference extends JWTPayload {
  sid: string;
  sub: string;
}

const sessionKeyPrefix = "biblioteca-uam:web-session:";
const redisGlobal = globalThis as typeof globalThis & { bibliotecaSessionRedis?: Redis };

function sessionRedis(): Redis {
  const url = process.env.REDIS_URL;
  if (!url) throw new Error("REDIS_URL es obligatorio para almacenar sesiones");
  redisGlobal.bibliotecaSessionRedis ??= new Redis(url, {
    enableReadyCheck: true,
    connectTimeout: 3000,
    commandTimeout: 4000,
    maxRetriesPerRequest: 2
  });
  return redisGlobal.bibliotecaSessionRedis;
}

export interface OidcTransaction extends JWTPayload {
  state: string;
  nonce: string;
  verifier: string;
  returnTo: string;
}

function key(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("SESSION_SECRET debe contener al menos 32 caracteres");
  return createHash("sha256").update(secret).digest();
}

export async function encryptCookie(
  payload: JWTPayload,
  expiresIn: string | number
): Promise<string> {
  const expiration = typeof expiresIn === "number" ? `${expiresIn}s` : expiresIn;
  return new EncryptJWT(payload)
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(expiration)
    .encrypt(key());
}

export async function decryptCookie<T extends JWTPayload>(value?: string): Promise<T | null> {
  if (!value) return null;
  try {
    const { payload } = await jwtDecrypt(value, key(), {
      keyManagementAlgorithms: ["dir"],
      contentEncryptionAlgorithms: ["A256GCM"]
    });
    return payload as T;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const reference = await decryptCookie<SessionReference>(store.get(SESSION_COOKIE)?.value);
  if (!reference?.sid || !reference.sub) return null;
  try {
    const serialized = await sessionRedis().get(`${sessionKeyPrefix}${reference.sid}`);
    if (!serialized) return null;
    const session = JSON.parse(serialized) as SessionPayload;
    return session.sub === reference.sub &&
      typeof session.accessToken === "string" &&
      typeof session.name === "string" &&
      Number.isFinite(session.expiresAt) &&
      session.expiresAt > Date.now() / 1000
      ? session
      : null;
  } catch {
    throw new Error("session_store_unavailable");
  }
}

export async function createSessionCookie(
  session: SessionPayload,
  ttlSeconds: number
): Promise<string> {
  if (!Number.isInteger(ttlSeconds) || ttlSeconds < 1 || session.expiresAt <= Date.now() / 1000)
    throw new Error("invalid_session_lifetime");
  const sid = randomUrlSafe();
  await sessionRedis().set(`${sessionKeyPrefix}${sid}`, JSON.stringify(session), "EX", ttlSeconds);
  return encryptCookie({ sid, sub: session.sub }, ttlSeconds);
}

export async function registerTransaction(transaction: OidcTransaction): Promise<void> {
  await sessionRedis().set(
    `biblioteca-uam:oidc-transaction:${transaction.state}`,
    JSON.stringify(transaction),
    "EX",
    600
  );
}

/** Redis GETDEL makes a matching OIDC transaction consumable exactly once. */
export async function consumeTransaction(state: string): Promise<OidcTransaction | null> {
  const raw = await sessionRedis().getdel(`biblioteca-uam:oidc-transaction:${state}`);
  if (!raw) return null;
  const value = JSON.parse(raw) as OidcTransaction;
  return value.state === state &&
    typeof value.nonce === "string" &&
    typeof value.verifier === "string" &&
    typeof value.returnTo === "string"
    ? value
    : null;
}

export async function deleteSession(cookieValue?: string): Promise<void> {
  const reference = await decryptCookie<SessionReference>(cookieValue);
  if (reference?.sid) await sessionRedis().del(`${sessionKeyPrefix}${reference.sid}`);
}

export function randomUrlSafe(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function pkceChallenge(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function publicIssuer(): string {
  return (process.env.OIDC_ISSUER ?? "http://localhost:8080/realms/biblioteca-uam").replace(
    /\/$/,
    ""
  );
}

export function publicSiteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function safeReturnTo(value: string | null | undefined, siteOrigin: string): string {
  if (!value?.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  try {
    const expectedOrigin = new URL(siteOrigin).origin;
    const target = new URL(value, expectedOrigin);
    if (target.origin !== expectedOrigin) return "/";
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return "/";
  }
}

export function internalIssuer(): string {
  return (process.env.OIDC_INTERNAL_ISSUER ?? publicIssuer()).replace(/\/$/, "");
}

export function oidcScopes(): string {
  return process.env.OIDC_SCOPES?.trim() || "openid portal:access";
}

export function useSecureCookies(): boolean {
  return process.env.APP_ENV
    ? process.env.APP_ENV !== "development"
    : process.env.NODE_ENV === "production";
}

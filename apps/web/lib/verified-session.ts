import { getSession, type SessionPayload } from "@/lib/auth";

export type VerifiedSession =
  { status: "authenticated"; session: SessionPayload } | { status: "anonymous" | "unavailable" };

export async function verifiedSession(): Promise<VerifiedSession> {
  try {
    const session = await getSession();
    if (!session) return { status: "anonymous" };
    const base =
      process.env.API_INTERNAL_URL ?? process.env.API_PUBLIC_URL ?? "http://localhost:4000/api/v1";
    const response = await fetch(`${base.replace(/\/$/, "")}/access/identity`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000)
    });
    if (response.status === 401) return { status: "anonymous" };
    if (!response.ok) return { status: "unavailable" };
    const body = (await response.json()) as { data?: { subject?: string } };
    if (body.data?.subject !== session.sub) return { status: "unavailable" };
    return { status: "authenticated", session };
  } catch {
    return { status: "unavailable" };
  }
}

import { getSession, type SessionPayload } from "@/lib/auth";
import { internalApiUrl } from "@/lib/access-gateway";

type InventorySession =
  | { status: "authenticated"; session: SessionPayload }
  | { status: "anonymous" | "forbidden" | "unavailable" };

/** Never use a local account attribute or portal:access as an inventory grant. */
export async function verifiedInventorySession(): Promise<InventorySession> {
  try {
    const session = await getSession();
    if (!session) return { status: "anonymous" };
    const response = await fetch(internalApiUrl("/access/thesis-inventory"), {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000)
    });
    if (response.status === 401) return { status: "anonymous" };
    if (response.status === 403) return { status: "forbidden" };
    if (!response.ok) return { status: "unavailable" };
    const body = (await response.json()) as { data?: { subject?: string } };
    if (body.data?.subject !== session.sub) return { status: "unavailable" };
    return { status: "authenticated", session };
  } catch {
    return { status: "unavailable" };
  }
}

import { getSession } from "./auth";

export async function adminApi<T>(path: string): Promise<T> {
  const session = await getSession();
  if (!session) throw new Error("session_required");
  const base =
    process.env.API_INTERNAL_URL ?? process.env.API_PUBLIC_URL ?? "http://localhost:4000/api/v1";
  const response = await fetch(`${base}/admin/${path}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${session.accessToken}` },
    cache: "no-store",
    signal: AbortSignal.timeout(8_000)
  });
  if (!response.ok) throw new Error(`admin_api_${response.status}`);
  return (await response.json()) as T;
}

import type { CollectionQuery, InventoryPage } from "@biblioteca-uam/contracts";
import { internalApiUrl } from "./access-gateway";
import { getSession } from "./auth";
import { collectionSearch } from "./collection-query";

type InventoryResult =
  | { status: "ready"; name: string; inventory: InventoryPage }
  | { status: "anonymous" | "forbidden" | "unavailable" };

export async function loadCollectionInventory(filters: CollectionQuery): Promise<InventoryResult> {
  try {
    const session = await getSession();
    if (!session) return { status: "anonymous" };
    const response = await fetch(
      internalApiUrl(`/access/collection-inventory${collectionSearch(filters, true)}`),
      {
        headers: { Authorization: `Bearer ${session.accessToken}` },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(5_000)
      }
    );
    if (response.status === 401) return { status: "anonymous" };
    if (response.status === 403) return { status: "forbidden" };
    if (!response.ok) return { status: "unavailable" };
    const { data } = (await response.json()) as { data?: InventoryPage };
    if (!data || data.subject !== session.sub) return { status: "unavailable" };
    return { status: "ready", name: session.name, inventory: data };
  } catch {
    return { status: "unavailable" };
  }
}

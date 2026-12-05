import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { loadCollectionInventory } from "@/lib/collection-inventory";
import { inventoryFilters, inventorySearch, type RouteSearch } from "@/lib/collection-query";
import { inventoryEnabled } from "@/lib/inventory-access";
import { editorialEnabled } from "@/lib/editorial-access";
import { CollectionWorkbench } from "./collection-workbench";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Inventario BiblioUAM",
  robots: { index: false, follow: false }
};
export default async function ThesisWorkbenchPage({
  searchParams
}: {
  searchParams: Promise<RouteSearch>;
}) {
  const host = (await headers()).get("host") ?? "";
  if (!inventoryEnabled(host)) notFound();
  const params = await searchParams;
  const view =
    params.vista === "estadisticas" || params.vista === "reglas" ? params.vista : "inventario";
  const filters = inventoryFilters(params, 15);
  const returnTo =
    "/gestion/tesis" + (view === "inventario" ? inventorySearch(filters) : `?vista=${view}`);
  const encoded = encodeURIComponent(returnTo);
  const result = await loadCollectionInventory(filters);
  if (result.status === "anonymous") redirect(`/api/auth/login?returnTo=${encoded}`);
  if (result.status === "forbidden")
    redirect(`/acceso?estado=solo-personal-bibliotecario&returnTo=${encoded}`);
  if (result.status !== "ready")
    redirect(`/acceso?estado=servicio-no-disponible&returnTo=${encoded}`);
  return (
    <CollectionWorkbench
      name={result.name}
      inventory={result.inventory}
      filters={filters}
      view={view}
      showEditorial={editorialEnabled(host)}
    />
  );
}

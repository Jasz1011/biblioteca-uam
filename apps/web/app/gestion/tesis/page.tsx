import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { loadCollectionInventory } from "@/lib/collection-inventory";
import { collectionFilters, collectionSearch, type RouteSearch } from "@/lib/collection-query";
import { backofficePreviewEnabled } from "@/lib/thesis-workbench";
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
  if (!backofficePreviewEnabled((await headers()).get("host") ?? "")) notFound();
  const params = await searchParams;
  const view =
    params.vista === "estadisticas" || params.vista === "reglas" ? params.vista : "inventario";
  const filters = collectionFilters(params, 15);
  const returnTo =
    "/gestion/tesis" + (view === "inventario" ? collectionSearch(filters) : `?vista=${view}`);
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
    />
  );
}

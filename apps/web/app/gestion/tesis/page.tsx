import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { verifiedInventorySession } from "@/lib/inventory-session";
import { backofficePreviewEnabled } from "@/lib/thesis-workbench";
import { Workbench } from "./workbench";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Inventario de tesis · Muestra local",
  robots: { index: false, follow: false }
};
export default async function ThesisWorkbenchPage() {
  if (!backofficePreviewEnabled((await headers()).get("host") ?? "")) notFound();
  const result = await verifiedInventorySession();
  if (result.status === "anonymous") redirect("/api/auth/login?returnTo=/gestion/tesis");
  if (result.status === "forbidden")
    redirect("/acceso?estado=solo-personal-bibliotecario&returnTo=/gestion/tesis");
  if (result.status !== "authenticated")
    redirect("/acceso?estado=servicio-no-disponible&returnTo=/gestion/tesis");
  // The API validates inventory permission before any workbench is rendered.
  return <Workbench name={result.session.name} />;
}

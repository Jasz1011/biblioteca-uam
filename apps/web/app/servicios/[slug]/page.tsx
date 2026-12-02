import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { Article, Gateway, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { librarySectionLinks } from "@/lib/official-content";
import type { Service } from "@/lib/types";

export const dynamic = "force-dynamic";

const getPublishedService = cache(async (slug: string) => {
  const service = await apiData<Service>(`/services/${encodeURIComponent(slug)}`).catch(() => null);
  return service?.isDevelopmentSeed ? null : service;
});

const previousDestinations = new Map([
  ["formacion-de-usuarios", "/capacitaciones-y-talleres"],
  ["asesoria-bibliografica", "/#atencion"],
  ["reserva-de-espacios", "/#atencion"]
]);

function serviceLink(service: Service) {
  const destination = service.actionUrl;
  if (
    destination?.startsWith("/") &&
    !destination.startsWith("//") &&
    !destination.includes("\\")
  ) {
    return { label: service.actionLabel ?? "Abrir servicio", href: destination };
  }
  try {
    const url = new URL(destination ?? "");
    if (url.protocol === "https:" && !url.username && !url.password) {
      return {
        label: service.actionLabel ?? `Abrir ${url.hostname}`,
        href: url.href,
        external: true
      };
    }
  } catch {
    // Contacto is the fallback when no valid published destination is available.
  }
  return { label: "Contactar a Biblioteca", href: "/contacto" };
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const service = await getPublishedService((await params).slug);
  return { title: service?.name ?? "Servicio de Biblioteca" };
}

export default async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getPublishedService(slug);
  if (!service) {
    const previous = previousDestinations.get(slug);
    if (previous) redirect(previous);
    notFound();
  }
  return (
    <PageShell
      title={service.name}
      description={service.summary}
      sectionLinks={librarySectionLinks}
      variant="article"
    >
      <Article>
        <p>{service.body}</p>
      </Article>
      <Gateway
        title={service.name}
        description="Canal indicado por la Biblioteca."
        primary={serviceLink(service)}
      />
    </PageShell>
  );
}

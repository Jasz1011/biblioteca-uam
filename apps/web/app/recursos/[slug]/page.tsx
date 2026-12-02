import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Article, Gateway, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { discoverySectionLinks } from "@/lib/official-content";
import type { Resource } from "@/lib/types";

export const dynamic = "force-dynamic";

const getResource = cache(async (slug: string) =>
  apiData<Resource>(`/resources/${encodeURIComponent(slug)}`)
);

function safeAccessUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getResource(slug).catch(() => null);
  if (!resource || resource.isDevelopmentSeed) return { title: "Recurso no encontrado" };
  return { title: resource.title, description: resource.description };
}

export default async function ResourceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const resource = await getResource(slug).catch(() => null);
  if (!resource || resource.isDevelopmentSeed) notFound();
  const accessUrl = safeAccessUrl(resource.accessUrl);
  const restricted = resource.accessPolicy === "INSTITUTIONAL";

  return (
    <PageShell
      eyebrow={resource.category}
      title={resource.title}
      description={resource.description}
      sectionLinks={discoverySectionLinks}
      variant="article"
    >
      <Article>
        <h2>Sobre este recurso</h2>
        <p>{resource.description}</p>
        {resource.accessNote ? <p>{resource.accessNote}</p> : null}
        <p>
          <Link className="ui-link" href="/busqueda">
            Bases de datos en acceso abierto
          </Link>
        </p>
      </Article>
      {accessUrl || restricted ? (
        <Gateway
          eyebrow="Destino externo"
          title={`Continuar a ${resource.title}`}
          description={
            restricted
              ? "Acceso institucional requerido. La autorización se comprueba antes de abrir el destino externo registrado."
              : "Este enlace abre la fuente pública registrada fuera del portal de la Biblioteca UAM."
          }
          primary={
            restricted
              ? {
                  label: "Acceder al recurso",
                  href: `/api/access/catalog/${encodeURIComponent(resource.slug)}`
                }
              : { label: "Abrir fuente pública", href: accessUrl!, external: true }
          }
        />
      ) : null}
    </PageShell>
  );
}

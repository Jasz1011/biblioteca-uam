import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ApiClientError } from "@biblioteca-uam/contracts";
import { Badge } from "@biblioteca-uam/ui";
import { Article, Gateway, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { repositoryUrl } from "@/lib/official-content";
import type { Thesis } from "@/lib/types";

export const dynamic = "force-dynamic";

type PublicThesis = Thesis & { isDevelopmentSeed?: boolean };

const fetchThesis = cache((slug: string) =>
  apiData<PublicThesis>(`/theses/${encodeURIComponent(slug)}`)
);

async function getPublishedThesis(slug: string): Promise<PublicThesis> {
  let item: PublicThesis;

  try {
    item = await fetchThesis(slug);
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  if (item.isDevelopmentSeed) {
    notFound();
  }

  return item;
}

function safeSourceUrl(sourceUrl: string): string {
  try {
    const url = new URL(sourceUrl);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : repositoryUrl;
  } catch {
    return repositoryUrl;
  }
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedThesis(slug);

  return {
    title: item.title,
    description: item.abstract,
    alternates: { canonical: `/tesis/${slug}` }
  };
}

export default async function ThesisDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getPublishedThesis(slug);

  return (
    <PageShell
      eyebrow={`${item.faculty} · ${item.year}`}
      title={item.title}
      description={item.abstract}
      variant="article"
    >
      <Article>
        <h2>Resumen</h2>
        <p>{item.abstract}</p>
        <h2>Autoría</h2>
        <p>{item.authors.join(", ")}</p>
        <h2>Palabras clave</h2>
        <div className="meta-row">
          {item.keywords.map((keyword) => (
            <Badge key={keyword}>{keyword}</Badge>
          ))}
        </div>
        <div className="action-row">
          <Link className="ui-link" href="/tesis">
            Volver a tesis
          </Link>
        </div>
      </Article>
      <Gateway
        eyebrow="Fuente institucional"
        title="Documento en el repositorio oficial"
        description="Consultá el registro y el documento disponible directamente en la plataforma institucional de la UAM."
        primary={{
          label: "Consultar en Acervo UAM",
          href: safeSourceUrl(item.sourceUrl),
          external: true
        }}
      />
    </PageShell>
  );
}

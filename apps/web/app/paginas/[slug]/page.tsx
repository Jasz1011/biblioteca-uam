import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Article, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { PageContent } from "@/lib/types";

export const dynamic = "force-dynamic";

const getPage = cache(async (slug: string) =>
  apiData<PageContent>(`/content/pages/${encodeURIComponent(slug)}`)
);

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug).catch(() => null);
  if (!page || page.isDevelopmentSeed) return { title: "Página no encontrada" };
  return { title: page.title, description: page.summary };
}

export default async function PublicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPage(slug).catch(() => null);
  if (!page || page.isDevelopmentSeed) notFound();

  return (
    <PageShell
      eyebrow="Biblioteca UAM"
      title={page.title}
      description={page.summary}
      variant="article"
    >
      <Article>
        {page.body.split(/\n{2,}/).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p>
          <Link className="ui-link" href="/">
            Volver al inicio
          </Link>
        </p>
      </Article>
    </PageShell>
  );
}

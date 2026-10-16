import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ApiClientError } from "@biblioteca-uam/contracts";
import { Badge } from "@biblioteca-uam/ui";
import { Article, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { NewsArticle } from "@/lib/types";

export const dynamic = "force-dynamic";

type PublicNewsArticle = NewsArticle & { isDevelopmentSeed?: boolean };

const newsDateFormatter = new Intl.DateTimeFormat("es-NI", {
  dateStyle: "long",
  timeZone: "America/Managua"
});

const fetchNewsArticle = cache((slug: string) =>
  apiData<PublicNewsArticle>(`/news/${encodeURIComponent(slug)}`)
);

async function getPublishedNewsArticle(slug: string): Promise<PublicNewsArticle> {
  let item: PublicNewsArticle;

  try {
    item = await fetchNewsArticle(slug);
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

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedNewsArticle(slug);

  return {
    title: item.title,
    description: item.excerpt,
    alternates: { canonical: `/noticias/${slug}` },
    openGraph: {
      type: "article",
      title: item.title,
      description: item.excerpt,
      publishedTime: item.publishedAt ?? undefined
    }
  };
}

export default async function NewsDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getPublishedNewsArticle(slug);

  return (
    <PageShell
      eyebrow={item.category?.name ?? "Noticias"}
      title={item.title}
      description={item.excerpt}
      variant="article"
    >
      <Article>
        <div className="meta-row">
          <Badge>{item.category?.name ?? "Biblioteca UAM"}</Badge>
          {item.publishedAt ? (
            <time dateTime={item.publishedAt}>
              {newsDateFormatter.format(new Date(item.publishedAt))}
            </time>
          ) : null}
        </div>
        <p className="prose-lead">{item.body}</p>
        <div className="action-row">
          <Link className="ui-link" href="/noticias">
            Volver a noticias
          </Link>
        </div>
      </Article>
    </PageShell>
  );
}

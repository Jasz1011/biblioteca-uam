import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { NewsArticle } from "@/lib/types";

export const dynamic = "force-dynamic";
export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const item = await apiData<NewsArticle>(`/news/${encodeURIComponent(slug)}`);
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
  } catch {
    return { title: "Noticia" };
  }
}
export default async function NewsDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let item: NewsArticle;
  try {
    item = await apiData<NewsArticle>(`/news/${encodeURIComponent(slug)}`);
  } catch {
    notFound();
  }
  return (
    <PageShell
      eyebrow={item.category?.name ?? "Noticias"}
      title={item.title}
      description={item.excerpt}
    >
      <div className="article-layout">
        <article className="prose">
          <div className="meta-row">
            <Badge>{item.category?.name ?? "Biblioteca UAM"}</Badge>
            {item.publishedAt && (
              <time dateTime={item.publishedAt}>
                {new Intl.DateTimeFormat("es-NI", {
                  dateStyle: "long",
                  timeZone: "America/Managua"
                }).format(new Date(item.publishedAt))}
              </time>
            )}
          </div>
          <p className="prose-lead">{item.body}</p>
          <div className="action-row">
            <Link className="ui-link" href="/noticias">
              Volver a noticias
            </Link>
          </div>
        </article>
        <aside className="article-aside">
          <strong>Seguí explorando</strong>
          <p>Conocé los próximos talleres, encuentros y actividades de la Biblioteca UAM.</p>
          <Link href="/eventos">Ver agenda</Link>
        </aside>
      </div>
    </PageShell>
  );
}

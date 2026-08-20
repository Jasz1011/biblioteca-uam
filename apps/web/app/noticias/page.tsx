import type { Metadata } from "next";
import { EmptyState, ErrorState, NewsCard } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiList } from "@/lib/api";
import type { NewsArticle } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Noticias",
  description: "Actualidad, talleres y novedades de la Biblioteca UAM.",
  alternates: { canonical: "/noticias" }
};
export default async function NewsPage() {
  try {
    const { data } = await apiList<NewsArticle>("/news?pageSize=24");
    return (
      <PageShell
        eyebrow="Actualidad"
        title="Historias que se escriben en la biblioteca"
        description="Talleres, novedades y momentos que conectan a la comunidad alrededor del conocimiento."
      >
        {data.length ? (
          <div className="card-grid">
            {data.map((item) => (
              <NewsCard
                key={item.id}
                eyebrow={item.category?.name ?? "Biblioteca"}
                title={item.title}
                description={item.excerpt}
                href={`/noticias/${item.slug}`}
                meta={
                  item.publishedAt
                    ? new Intl.DateTimeFormat("es-NI", {
                        dateStyle: "long",
                        timeZone: "America/Managua"
                      }).format(new Date(item.publishedAt))
                    : undefined
                }
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No hay noticias publicadas">
            Volvé pronto para conocer novedades.
          </EmptyState>
        )}
      </PageShell>
    );
  } catch {
    return (
      <PageShell title="Noticias" description="Actualidad de la biblioteca">
        <ErrorState>No fue posible cargar las noticias.</ErrorState>
      </PageShell>
    );
  }
}

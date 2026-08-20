import type { Metadata } from "next";
import { EmptyState, ErrorState, SearchInput, ThesisCard } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { Thesis } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Tesis y producción académica",
  description: "Explorá referencias de tesis y producción académica de la UAM.",
  alternates: { canonical: "/tesis" }
};
export default async function ThesesPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  try {
    const items = await apiData<Thesis[]>(`/theses${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    return (
      <PageShell
        eyebrow="Repositorio"
        title="Producción académica que abre nuevas preguntas"
        description="Explorá la experiencia de búsqueda y accedé al repositorio institucional para consultar la producción académica de la UAM."
      >
        <form className="search-form" action="/tesis">
          <label className="sr-only" htmlFor="thesis-search">
            Buscar tesis
          </label>
          <SearchInput
            id="thesis-search"
            name="q"
            defaultValue={q}
            placeholder="Tema, título o facultad"
          />
          <button className="ui-button ui-button--primary" type="submit">
            Buscar
          </button>
        </form>
        {items.length ? (
          <>
            <p className="preview-note">
              Esta vista utiliza registros demostrativos. Para consultar documentos reales, visitá
              el repositorio institucional.
            </p>
            <div className="card-grid">
              {items.map((item) => (
                <ThesisCard
                  key={item.id}
                  eyebrow={`${item.faculty} · ${item.year}`}
                  title={item.title}
                  description={item.abstract}
                  href={`/tesis/${item.slug}`}
                  meta={item.authors.join(", ")}
                />
              ))}
            </div>
          </>
        ) : (
          <EmptyState title="No encontramos coincidencias">
            Probá con una palabra más amplia o revisá la ortografía.
          </EmptyState>
        )}
      </PageShell>
    );
  } catch {
    return (
      <PageShell title="Tesis" description="Producción académica">
        <ErrorState>No fue posible consultar las referencias de tesis.</ErrorState>
      </PageShell>
    );
  }
}

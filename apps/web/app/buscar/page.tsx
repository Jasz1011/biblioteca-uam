import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, ErrorState, SearchInput } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { SearchResult } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Buscar",
  description: "Buscá noticias, servicios, recursos y tesis en el portal de Biblioteca UAM.",
  alternates: { canonical: "/buscar" }
};
export default async function SearchPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  let items: SearchResult[] = [];
  let failed = false;
  if (q.length >= 2) {
    try {
      items = await apiData<SearchResult[]>(`/search?q=${encodeURIComponent(q)}`);
    } catch {
      failed = true;
    }
  }
  return (
    <PageShell
      eyebrow="Búsqueda"
      title="Un punto de partida para cada pregunta"
      description="Encontrá servicios, recursos, noticias y producción académica publicados en el portal de la Biblioteca UAM."
    >
      <form className="search-form" action="/buscar">
        <label className="sr-only" htmlFor="global-search">
          Término de búsqueda
        </label>
        <SearchInput
          id="global-search"
          name="q"
          defaultValue={q}
          minLength={2}
          required
          placeholder="Tema, título, recurso o servicio"
        />
        <button className="ui-button ui-button--primary" type="submit">
          Buscar
        </button>
      </form>
      {failed ? (
        <ErrorState>No fue posible completar la búsqueda. Intentá nuevamente.</ErrorState>
      ) : !q ? (
        <EmptyState title="¿Qué querés descubrir?">
          Escribí al menos dos caracteres para empezar.
        </EmptyState>
      ) : items.length === 0 ? (
        <EmptyState title="No encontramos resultados">
          Probá con términos más generales o explorá las secciones principales.
        </EmptyState>
      ) : (
        <div className="search-results" aria-live="polite">
          <p>
            {items.length} resultados para <strong>{q}</strong>
          </p>
          {items.map((item) => (
            <Link
              className="ui-card search-result-card"
              key={`${item.type}-${item.id}`}
              href={item.href}
            >
              <p className="ui-card__eyebrow">{item.type}</p>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}

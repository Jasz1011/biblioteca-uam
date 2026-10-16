import type { Metadata } from "next";
import { EmptyShelf, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { researchSectionLinks, searchableDirectory } from "@/lib/official-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buscar",
  description: "Buscá contenido público y secciones verificadas de la Biblioteca UAM.",
  alternates: { canonical: "/buscar" }
};

interface PublicSearchResult {
  id: string;
  type: string;
  title: string;
  description: string;
  href: string;
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-NI");
}

export default async function SearchPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? (params.q[0] ?? "") : (params.q ?? "");
  const query = rawQuery.trim();
  const normalizedQuery = normalize(query);

  const directoryResults =
    query.length >= 2
      ? searchableDirectory
          .filter((item) =>
            normalize(`${item.label} ${item.href.replaceAll("-", " ")}`).includes(normalizedQuery)
          )
          .map((item) => ({
            title: item.label,
            description: "Acceso verificado dentro del portal de la Biblioteca UAM.",
            meta: "Sección",
            href: item.href,
            action: "Abrí la página",
            ...(item.external ? { external: true } : {})
          }))
      : [];

  let contentResults: PublicSearchResult[] = [];
  if (query.length >= 2) {
    try {
      contentResults = await apiData<PublicSearchResult[]>(
        `/search?q=${encodeURIComponent(query)}`
      );
    } catch {
      contentResults = [];
    }
  }

  const knownDestinations = new Set(contentResults.map((item) => item.href));
  const results = [
    ...contentResults.map((item) => ({
      title: item.title,
      description: item.description,
      meta: item.type,
      href: item.href,
      action: "Abrí el contenido"
    })),
    ...directoryResults.filter((item) => !knownDestinations.has(item.href))
  ];

  return (
    <PageShell
      eyebrow="Búsqueda pública"
      title="¿Qué necesitás encontrar?"
      description="Buscá contenido publicado y accesos verificados de la Biblioteca Pablo Antonio Cuadra."
      sectionLinks={researchSectionLinks}
      variant="directory"
    >
      <PageSection
        eyebrow="Búsqueda"
        title="Escribí una sección, servicio o contenido"
        description="La consulta combina el contenido público de la plataforma con su directorio verificado."
      >
        <form className="search-form" action="/buscar" method="get" role="search">
          <label className="sr-only" htmlFor="directory-search">
            Buscar en el contenido público de la Biblioteca
          </label>
          <input
            className="ui-input"
            id="directory-search"
            name="q"
            type="search"
            defaultValue={query}
            minLength={2}
            required
            autoComplete="off"
            placeholder="Ejemplo: catálogo, evento, asesoría o tesis"
          />
          <button className="ui-button ui-button--primary" type="submit">
            Buscar
          </button>
        </form>

        <div aria-live="polite">
          {!query ? (
            <EmptyShelf title="Empezá por una palabra">
              Escribí al menos dos caracteres para buscar en el portal.
            </EmptyShelf>
          ) : query.length < 2 ? (
            <EmptyShelf title="Necesitamos un poco más">
              Escribí al menos dos caracteres para realizar la búsqueda.
            </EmptyShelf>
          ) : results.length ? (
            <LinkLedger label={`Resultados para ${query}`} items={results} />
          ) : (
            <EmptyShelf title="No encontramos contenido coincidente">
              Probá con un término más general o revisá los accesos sugeridos en esta página.
            </EmptyShelf>
          )}
        </div>
      </PageSection>
    </PageShell>
  );
}

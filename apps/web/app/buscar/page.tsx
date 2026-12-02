import type { Metadata } from "next";
import { ErrorState } from "@biblioteca-uam/ui";
import { EmptyShelf, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { researchSectionLinks, searchableDirectory } from "@/lib/official-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buscar",
  description: "Buscá contenido público de este portal.",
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
  const valid = !Array.isArray(params.q) && query.length >= 2 && query.length <= 120;
  const normalizedQuery = normalize(query);

  const directoryResults = valid
    ? searchableDirectory
        .filter((item) =>
          normalize(`${item.label} ${item.href.replaceAll("-", " ")}`).includes(normalizedQuery)
        )
        .map((item) => ({
          title: item.label,
          description: "Acceso desde el portal de Biblioteca UAM.",
          meta: "Sección",
          href: item.href,
          action: item.href.startsWith("/api/access/") ? "Acceso institucional" : "Abrí el enlace",
          ...(item.external ? { external: true } : {})
        }))
    : [];

  let contentResults: PublicSearchResult[] = [];
  let unavailable = false;
  if (valid) {
    try {
      contentResults = await apiData<PublicSearchResult[]>(
        `/search?q=${encodeURIComponent(query)}`
      );
    } catch {
      unavailable = true;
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
      title="Buscar en el portal"
      description="Consultá el contenido público del portal. Para buscar libros por título, autor o ISBN, usá el Catálogo bibliográfico."
      sectionLinks={researchSectionLinks}
      variant="directory"
    >
      <PageSection title="Búsqueda">
        <form className="search-form" action="/buscar" method="get" role="search">
          <label className="sr-only" htmlFor="directory-search">
            Buscar en el contenido público de la Biblioteca
          </label>
          <input
            className="ui-input"
            id="directory-search"
            name="q"
            type="search"
            defaultValue={query.slice(0, 120)}
            minLength={2}
            maxLength={120}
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
          ) : !valid ? (
            <EmptyShelf title="Revisá la consulta">
              Ingresá una consulta de entre 2 y 120 caracteres.
            </EmptyShelf>
          ) : unavailable ? (
            <ErrorState title="La búsqueda no está disponible">
              Tu consulta se conservó. Podés volver a intentarlo o abrir uno de los accesos de esta
              página.
            </ErrorState>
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

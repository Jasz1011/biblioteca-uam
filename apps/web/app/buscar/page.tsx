import type { Metadata } from "next";
import { EmptyShelf, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { researchSectionLinks, searchableDirectory } from "@/lib/official-content";

export const metadata: Metadata = {
  title: "Buscar",
  description: "Buscá secciones verificadas del portal de la Biblioteca UAM.",
  alternates: { canonical: "/buscar" }
};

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
  const results =
    query.length >= 2
      ? searchableDirectory.filter((item) =>
          normalize(`${item.label} ${item.href.replaceAll("-", " ")}`).includes(normalizedQuery)
        )
      : [];

  return (
    <PageShell
      eyebrow="Directorio del portal"
      title="¿Qué necesitás encontrar?"
      description="Buscá páginas y accesos verificados de la Biblioteca Pablo Antonio Cuadra."
      sectionLinks={researchSectionLinks}
      variant="directory"
    >
      <PageSection
        eyebrow="Búsqueda"
        title="Escribí una sección o servicio"
        description="Probá con recursos, catálogo, asesorías, contacto o preguntas frecuentes."
      >
        <form className="search-form" action="/buscar" method="get" role="search">
          <label className="sr-only" htmlFor="directory-search">
            Buscar en el directorio de la Biblioteca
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
            placeholder="Ejemplo: catálogo, asesorías o contacto"
          />
          <button className="ui-button ui-button--primary" type="submit">
            Buscar
          </button>
        </form>

        <div aria-live="polite">
          {!query ? (
            <EmptyShelf title="Empezá por una palabra">
              Escribí al menos dos caracteres para recorrer el directorio del portal.
            </EmptyShelf>
          ) : query.length < 2 ? (
            <EmptyShelf title="Necesitamos un poco más">
              Escribí al menos dos caracteres para realizar la búsqueda.
            </EmptyShelf>
          ) : results.length ? (
            <LinkLedger
              label={`Resultados para ${query}`}
              items={results.map((item) => ({
                title: item.label,
                description: "Acceso verificado dentro del portal de la Biblioteca UAM.",
                meta: "Sección",
                href: item.href,
                action: "Abrí la página",
                ...(item.external ? { external: true } : {})
              }))}
            />
          ) : (
            <EmptyShelf title="No encontramos esa sección">
              Probá con un término más general o revisá los accesos sugeridos en esta página.
            </EmptyShelf>
          )}
        </div>
      </PageSection>
    </PageShell>
  );
}

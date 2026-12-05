"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type CSSProperties } from "react";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, RotateCcw, Search } from "lucide-react";
import {
  materialLabels,
  materialTypeSchema,
  type CollectionPage,
  type CollectionQuery,
  type CollectionRecord
} from "@biblioteca-uam/contracts";
import { collectionSearch } from "@/lib/collection-query";
import { getFacultyIdentity } from "@/lib/faculty-identity";
import styles from "./theses.module.css";
import { FacultyCover } from "./faculty-cover";

function pageNumbers(current: number, total: number): (number | string)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const shown = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((x) => shown.add(x));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((x) => shown.add(x));
  const numbers = [...shown].filter((x) => x >= 1 && x <= total).sort((a, b) => a - b);
  return numbers.flatMap((n, i) => (i && n - numbers[i - 1]! > 1 ? [`gap-${n}`, n] : [n]));
}

type ServerCatalogue = Omit<CollectionPage, "records"> & { filters: CollectionQuery };

export function ThesisCatalog({
  items,
  server
}: {
  items: readonly CollectionRecord[];
  server: ServerCatalogue;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(server.filters.q ?? "");
  const [academicUnit, setAcademicUnit] = useState(server.filters.faculty ?? "");
  const [year, setYear] = useState(server.filters.year?.toString() ?? "");
  const [materialType, setMaterialType] = useState(server.filters.type ?? "");
  const catalogueHeading = useRef<HTMLHeadingElement>(null);
  const { total, pageSize: size, page: currentPage } = server;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const firstIndex = (currentPage - 1) * size;

  function goToPage(next: number) {
    if (next === currentPage || next < 1 || next > totalPages) return;
    router.push(`/bibliouam${collectionSearch({ ...server.filters, page: next })}#coleccion`, {
      scroll: false
    });
    catalogueHeading.current?.focus({ preventScroll: true });
    catalogueHeading.current?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
    });
  }

  const appliedFilters = Boolean(
    server.filters.q || server.filters.type || server.filters.faculty || server.filters.year
  );
  const hasFilters = Boolean(query || academicUnit || year || materialType || appliedFilters);
  const resetFilters = () => {
    if (appliedFilters || server.page > 1) {
      router.push("/bibliouam#coleccion", { scroll: false });
    }
    setQuery("");
    setAcademicUnit("");
    setYear("");
    setMaterialType("");
  };

  return (
    <section className={styles.catalogue} aria-labelledby="thesis-catalogue-title">
      <header className={styles.catalogueHeader}>
        <div>
          <h2 id="thesis-catalogue-title" ref={catalogueHeading} tabIndex={-1}>
            Colección BiblioUAM
          </h2>
        </div>
        <p className={styles.resultCount} aria-live="polite" aria-atomic="true">
          <strong>{total}</strong> {total === 1 ? "registro" : "registros"}
        </p>
      </header>

      <form
        className={styles.filters}
        role="search"
        aria-label="Filtrar colección"
        action="/bibliouam#coleccion"
      >
        <label className={styles.searchField}>
          <span>Buscar por tema, título o palabra clave</span>
          <span className={styles.inputShell}>
            <Search aria-hidden="true" />
            <input
              type="search"
              name="q"
              maxLength={120}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ej. sostenibilidad, derecho, salud..."
              autoComplete="off"
            />
          </span>
        </label>

        <label className={styles.selectField}>
          <span>Tipo de material</span>
          <select
            name="type"
            value={materialType}
            onChange={(event) => {
              const parsed = materialTypeSchema.safeParse(event.target.value);
              setMaterialType(parsed.success ? parsed.data : "");
            }}
          >
            <option value="">Todos los tipos</option>
            {materialTypeSchema.options.map((type) => (
              <option key={type} value={type}>
                {materialLabels[type]}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.selectField}>
          <span>Área académica</span>
          <select
            aria-label="Área académica"
            name="faculty"
            value={academicUnit}
            onChange={(event) => setAcademicUnit(event.target.value)}
          >
            <option value="">Todas las áreas</option>
            {server.faculties.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.selectField}>
          <span>Año</span>
          <select
            aria-label="Año"
            name="year"
            value={year}
            onChange={(event) => setYear(event.target.value)}
          >
            <option value="">Todos</option>
            {server.years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.filterActions}>
          <button type="submit" className={styles.resetButton}>
            <Search aria-hidden="true" /> Buscar
          </button>
          <button
            type="button"
            className={styles.resetButton}
            onClick={resetFilters}
            disabled={!hasFilters && currentPage === 1}
          >
            <RotateCcw aria-hidden="true" />
            Limpiar
          </button>
        </div>
      </form>

      {items.length ? (
        <>
          <ol
            className={styles.thesisList}
            id="thesis-results"
            aria-label="Materiales del catálogo"
            start={firstIndex + 1}
          >
            {items.map((item) => (
              <li
                key={item.id}
                className={styles.thesisItem}
                style={
                  { "--thesis-hover": getFacultyIdentity(item.faculty).paper } as CSSProperties
                }
              >
                <Link href={`/bibliouam/${item.slug}`} className={styles.thesisLink}>
                  <FacultyCover
                    faculty={item.faculty}
                    year={item.year}
                    materialType={item.materialType}
                  />
                  <span className={styles.thesisBody}>
                    <span className={styles.thesisMeta}>
                      <span>
                        {item.materialType && item.materialType !== "THESIS"
                          ? materialLabels[item.materialType]
                          : item.career
                            ? "Carrera"
                            : "Área académica"}
                      </span>
                      <span className={styles.careerName}>{item.career ?? item.faculty}</span>
                    </span>
                    <strong>{item.title}</strong>
                    <span className={styles.abstract}>{item.abstract}</span>
                    <span className={styles.keywords} aria-label="Palabras clave">
                      {item.keywords.slice(0, 3).map((keyword) => (
                        <span key={keyword}>{keyword}</span>
                      ))}
                    </span>
                  </span>
                  <span className={styles.thesisAction}>
                    <span>{item.year}</span>
                    <span>
                      Ver ficha <ArrowRight aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <footer className={styles.pagination}>
            <p className={styles.pageSummary} aria-live="polite" aria-atomic="true">
              Mostrando{" "}
              <strong>
                {firstIndex + 1}–{firstIndex + items.length}
              </strong>{" "}
              de <strong>{total}</strong> registros
              <span>
                Página {currentPage} de {totalPages}
              </span>
            </p>
            <nav className={styles.pageNavigation} aria-label="Paginación de la colección">
              <button
                type="button"
                className={styles.pageDirection}
                aria-label="Página anterior"
                aria-controls="thesis-results"
                disabled={currentPage === 1}
                onClick={() => goToPage(currentPage - 1)}
              >
                <ChevronLeft aria-hidden="true" />
                <span>Anterior</span>
              </button>
              <ol className={styles.pageNumbers} aria-label="Páginas">
                {pageNumbers(currentPage, totalPages).map((n) => (
                  <li key={n}>
                    {typeof n === "number" ? (
                      <button
                        type="button"
                        aria-label={`Página ${n}`}
                        aria-current={n === currentPage ? "page" : undefined}
                        aria-controls="thesis-results"
                        onClick={() => goToPage(n)}
                      >
                        {n}
                      </button>
                    ) : (
                      <span className={styles.pageGap} aria-hidden="true">
                        …
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              <button
                type="button"
                className={styles.pageDirection}
                aria-label="Página siguiente"
                aria-controls="thesis-results"
                disabled={currentPage === totalPages}
                onClick={() => goToPage(currentPage + 1)}
              >
                <span>Siguiente</span>
                <ChevronRight aria-hidden="true" />
              </button>
            </nav>
          </footer>
        </>
      ) : (
        <div className={styles.emptyState} role="status">
          <BookOpen aria-hidden="true" />
          <div>
            <h3>
              {appliedFilters
                ? "No encontramos coincidencias"
                : "Todavía no hay materiales publicados"}
            </h3>
            <p>
              {appliedFilters
                ? "Probá con otra palabra o restablecé los filtros para ver toda la colección."
                : "Los registros aparecerán aquí cuando la Biblioteca disponga de metadatos autorizados para publicación."}
            </p>
          </div>
          <button type="button" onClick={resetFilters} disabled={!hasFilters}>
            Ver toda la colección
          </button>
        </div>
      )}
    </section>
  );
}

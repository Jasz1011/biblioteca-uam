"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, RotateCcw, Search } from "lucide-react";
import type { CatalogThesis } from "@/lib/demo-theses";
import { getFacultyIdentity } from "@/lib/faculty-identity";
import styles from "./theses.module.css";
import { FacultyCover } from "./faculty-cover";

const PAGE_SIZE = 8;
function pageNumbers(current: number, total: number): (number | string)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const shown = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((x) => shown.add(x));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((x) => shown.add(x));
  const numbers = [...shown].filter((x) => x >= 1 && x <= total).sort((a, b) => a - b);
  return numbers.flatMap((n, i) => (i && n - numbers[i - 1]! > 1 ? [`gap-${n}`, n] : [n]));
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-NI");
}

export function ThesisCatalog({ items }: { items: readonly CatalogThesis[] }) {
  const [query, setQuery] = useState("");
  const [academicUnit, setAcademicUnit] = useState("all");
  const [year, setYear] = useState("all");
  const [page, setPage] = useState(1);
  const catalogueHeading = useRef<HTMLHeadingElement>(null);
  const deferredQuery = useDeferredValue(query);

  const academicUnits = useMemo(
    () =>
      [...new Set(items.map((item) => item.career ?? item.faculty))].sort((a, b) =>
        a.localeCompare(b, "es")
      ),
    [items]
  );
  const academicUnitLabel = items.some((item) => item.career) ? "Carrera" : "Área académica";
  const years = useMemo(
    () => [...new Set(items.map((item) => item.year))].sort((a, b) => b - a),
    [items]
  );
  const visibleItems = useMemo(() => {
    const needle = normalize(deferredQuery.trim());
    return items.filter((item) => {
      const haystack = normalize(
        [
          item.title,
          item.abstract,
          item.faculty,
          item.career,
          item.authors.join(" "),
          item.keywords.join(" ")
        ].join(" ")
      );
      return (
        (!needle || haystack.includes(needle)) &&
        (academicUnit === "all" || (item.career ?? item.faculty) === academicUnit) &&
        (year === "all" || String(item.year) === year)
      );
    });
  }, [academicUnit, deferredQuery, items, year]);
  const totalPages = Math.max(1, Math.ceil(visibleItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = visibleItems.slice(firstIndex, firstIndex + PAGE_SIZE);

  function goToPage(next: number) {
    if (next === currentPage || next < 1 || next > totalPages) return;
    setPage(next);
    catalogueHeading.current?.focus({ preventScroll: true });
    catalogueHeading.current?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
    });
  }

  const hasFilters = Boolean(query || academicUnit !== "all" || year !== "all");
  const resetFilters = () => {
    setQuery("");
    setAcademicUnit("all");
    setYear("all");
    setPage(1);
  };

  return (
    <section className={styles.catalogue} aria-labelledby="thesis-catalogue-title">
      <header className={styles.catalogueHeader}>
        <div>
          <h2 id="thesis-catalogue-title" ref={catalogueHeading} tabIndex={-1}>
            Investigaciones por descubrir
          </h2>
        </div>
        <p className={styles.resultCount} aria-live="polite" aria-atomic="true">
          <strong>{visibleItems.length}</strong>{" "}
          {visibleItems.length === 1 ? "registro" : "registros"}
        </p>
      </header>

      <div className={styles.filters} role="search" aria-label="Filtrar tesis">
        <label className={styles.searchField}>
          <span>Buscar por tema, título o palabra clave</span>
          <span className={styles.inputShell}>
            <Search aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Ej. sostenibilidad, derecho, salud..."
              autoComplete="off"
            />
          </span>
        </label>

        <label className={styles.selectField}>
          <span>{academicUnitLabel}</span>
          <select
            aria-label={academicUnitLabel}
            value={academicUnit}
            onChange={(event) => {
              setAcademicUnit(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">
              {academicUnitLabel === "Carrera" ? "Todas las carreras" : "Todas las áreas"}
            </option>
            {academicUnits.map((item) => (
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
            value={year}
            onChange={(event) => {
              setYear(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">Todos</option>
            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className={styles.resetButton}
          onClick={resetFilters}
          disabled={!hasFilters}
        >
          <RotateCcw aria-hidden="true" />
          Limpiar
        </button>
      </div>

      {visibleItems.length ? (
        <>
          <ol
            className={styles.thesisList}
            id="thesis-results"
            aria-label="Tesis del catálogo"
            start={firstIndex + 1}
          >
            {pageItems.map((item) => (
              <li
                key={item.id}
                className={styles.thesisItem}
                style={
                  { "--thesis-hover": getFacultyIdentity(item.faculty).paper } as CSSProperties
                }
              >
                <Link href={`/bibliouam/${item.slug}`} className={styles.thesisLink}>
                  <FacultyCover faculty={item.faculty} year={item.year} />
                  <span className={styles.thesisBody}>
                    <span className={styles.thesisMeta}>
                      <span>{item.career ? "Carrera" : "Área académica"}</span>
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
                {firstIndex + 1}–{firstIndex + pageItems.length}
              </strong>{" "}
              de <strong>{visibleItems.length}</strong> tesis
              <span>
                Página {currentPage} de {totalPages}
              </span>
            </p>
            <nav className={styles.pageNavigation} aria-label="Paginación de tesis">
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
              {items.length ? "No encontramos coincidencias" : "Todavía no hay tesis publicadas"}
            </h3>
            <p>
              {items.length
                ? "Probá con otra palabra o restablecé los filtros para ver toda la colección."
                : "Los registros aparecerán aquí cuando la Biblioteca disponga de metadatos autorizados para publicación."}
            </p>
          </div>
          <button type="button" onClick={resetFilters} disabled={!items.length}>
            Ver toda la colección
          </button>
        </div>
      )}
    </section>
  );
}

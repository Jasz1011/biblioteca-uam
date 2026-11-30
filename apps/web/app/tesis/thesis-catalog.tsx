"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { ArrowRight, BookOpen, RotateCcw, Search } from "lucide-react";
import type { CatalogThesis } from "@/lib/demo-theses";
import styles from "./theses.module.css";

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

  const hasFilters = Boolean(query || academicUnit !== "all" || year !== "all");
  const resetFilters = () => {
    setQuery("");
    setAcademicUnit("all");
    setYear("all");
  };

  return (
    <section className={styles.catalogue} aria-labelledby="thesis-catalogue-title">
      <header className={styles.catalogueHeader}>
        <div>
          <h2 id="thesis-catalogue-title">Investigaciones por descubrir</h2>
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
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ej. sostenibilidad, derecho, salud..."
              autoComplete="off"
            />
          </span>
        </label>

        <label className={styles.selectField}>
          <span>{academicUnitLabel}</span>
          <select value={academicUnit} onChange={(event) => setAcademicUnit(event.target.value)}>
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
          <select value={year} onChange={(event) => setYear(event.target.value)}>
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
        <ol className={styles.thesisList}>
          {visibleItems.map((item, index) => (
            <li
              key={item.id}
              className={styles.thesisItem}
              data-featured={index === 0 || undefined}
            >
              <Link href={`/tesis/${item.slug}`} className={styles.thesisLink}>
                <span
                  className={styles.cover}
                  data-tone={String((index % 5) + 1)}
                  aria-hidden="true"
                >
                  <span className={styles.coverSeal}>TESIS</span>
                  <span className={styles.coverLines} />
                  <span className={styles.coverYear}>{item.year}</span>
                </span>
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

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, FileText, GraduationCap } from "lucide-react";
import { ThesisCatalog } from "../tesis/thesis-catalog";
import styles from "../tesis/theses.module.css";
import { apiData } from "@/lib/api";
import { demoTheses, thesisPreviewEnabled } from "@/lib/demo-theses";
import type { CollectionPage } from "@biblioteca-uam/contracts";
import { collectionFilters, collectionSearch, type RouteSearch } from "@/lib/collection-query";
import { repositoryUrl } from "@/lib/official-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "BiblioUAM",
    description:
      "Explorá la producción académica y metadatos públicos en BiblioUAM, con acceso a la fuente institucional cuando esté disponible.",
    alternates: { canonical: "/bibliouam" },
    ...(thesisPreviewEnabled() ? { robots: { index: false, follow: false } } : {})
  };
}

export default async function BiblioUamPage({
  searchParams
}: {
  searchParams: Promise<RouteSearch>;
}) {
  const filters = collectionFilters(await searchParams, 8);
  const catalogue = await apiData<CollectionPage>(
    `/collection${collectionSearch(filters, true)}`
  ).catch(() => null);
  const usesDemoCollection =
    thesisPreviewEnabled() &&
    catalogue?.total === 0 &&
    !filters.q &&
    !filters.type &&
    !filters.faculty &&
    !filters.year;

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={`site-container ${styles.heroInner}`}>
          <nav className={styles.breadcrumb} aria-label="Migas de pan">
            <Link href="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">BiblioUAM</span>
          </nav>

          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.kicker}>Biblioteca Pablo Antonio Cuadra</p>
              <h1>BiblioUAM</h1>
              <p>
                Explorá la producción académica desde sus metadatos y continuá hacia la fuente
                institucional cuando exista un registro autorizado.
              </p>
              <a className={styles.heroAction} href="#coleccion">
                Explorar la colección <ArrowRight aria-hidden="true" />
              </a>
            </div>

            <div className={styles.archiveScene} aria-hidden="true">
              <span className={styles.archiveHalo} />
              <span className={styles.bookSpine} data-spine="one">
                <small>INVESTIGACIÓN</small>
                <strong>UAM</strong>
                <i />
              </span>
              <span className={styles.bookSpine} data-spine="two">
                <small>TESIS</small>
                <strong>2025</strong>
                <i />
              </span>
              <span className={styles.bookSpine} data-spine="three">
                <small>ACERVO</small>
                <strong>PAC</strong>
                <i />
              </span>
              <span className={styles.archiveShelf} />
            </div>
          </div>

          <div className={styles.heroFacts} aria-label="Qué ofrece esta sección">
            <span>
              <FileText aria-hidden="true" />
              Metadatos públicos
            </span>
            <span>
              <GraduationCap aria-hidden="true" />
              Producción académica
            </span>
            <span>
              <BookOpen aria-hidden="true" />
              Fuente identificada
            </span>
          </div>
        </div>
      </header>

      <main className={`site-container ${styles.content}`} id="coleccion">
        {!catalogue ? (
          <section className={`${styles.emptyState} ${styles.loadError}`} role="alert">
            <BookOpen aria-hidden="true" />
            <div>
              <h2>El catálogo no está disponible en este momento</h2>
              <p>
                No pudimos consultar la fuente de metadatos. Intentá nuevamente cuando el servicio
                esté disponible.
              </p>
            </div>
            <Link href="/bibliouam">Intentar nuevamente</Link>
          </section>
        ) : null}

        {usesDemoCollection ? (
          <aside className={styles.demoNotice} aria-labelledby="demo-notice-title">
            <span className={styles.demoNoticeMark} aria-hidden="true">
              VISTA PREVIA
            </span>
            <div>
              <h2 id="demo-notice-title">Colección de muestra para explorar el catálogo</h2>
              <p>
                Estos {demoTheses.length} registros tienen títulos y autorías ficticios. No son
                tesis reales de la UAM. Comparten un PDF de prueba con acceso institucional.
              </p>
            </div>
          </aside>
        ) : null}

        {catalogue ? (
          <ThesisCatalog
            key={collectionSearch({ ...filters, page: 1 })}
            items={usesDemoCollection ? demoTheses : catalogue.records}
            server={
              usesDemoCollection
                ? undefined
                : {
                    filters,
                    total: catalogue.total,
                    page: catalogue.page,
                    pageSize: catalogue.pageSize,
                    faculties: catalogue.faculties,
                    years: catalogue.years
                  }
            }
          />
        ) : null}

        <section className={styles.repositoryGateway}>
          <div>
            <h2>¿Buscás el repositorio institucional completo?</h2>
          </div>
          <div>
            <p>
              Acervo UAM continúa siendo la fuente institucional para consultar sus registros y los
              documentos que la Universidad haya publicado.
            </p>
            <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
              Acceder a Acervo UAM <ArrowUpRight aria-hidden="true" />
              <span className="sr-only"> — acervo.uam.edu.ni (se abre en una nueva pestaña)</span>
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}

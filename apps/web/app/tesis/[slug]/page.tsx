import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowLeft, BookOpen, FileText, GraduationCap, LockKeyhole } from "lucide-react";
import { ApiClientError } from "@biblioteca-uam/contracts";
import styles from "../theses.module.css";
import { apiData } from "@/lib/api";
import { findDemoThesis, thesisPreviewEnabled, type CatalogThesis } from "@/lib/demo-theses";
import type { Thesis } from "@/lib/types";

export const dynamic = "force-dynamic";

type PublicThesis = Thesis & { isDevelopmentSeed?: boolean };

const fetchThesis = cache((slug: string) =>
  apiData<PublicThesis>(`/theses/${encodeURIComponent(slug)}`)
);

async function getThesis(slug: string): Promise<CatalogThesis> {
  const demoItem = findDemoThesis(slug);
  if (demoItem && thesisPreviewEnabled()) return demoItem;

  let item: PublicThesis;

  try {
    item = await fetchThesis(slug);
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  if (item.isDevelopmentSeed) {
    notFound();
  }

  return item;
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getThesis(slug);

  return {
    title: item.title,
    description: item.isDemo
      ? `Registro ficticio de demostración. ${item.abstract}`
      : item.abstract,
    alternates: { canonical: `/tesis/${slug}` },
    robots: item.isDemo ? { index: false, follow: false } : undefined
  };
}

export default async function ThesisDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getThesis(slug);

  return (
    <div className={`${styles.page} ${styles.detailPage}`}>
      <main className={`site-container ${styles.detail}`}>
        <nav className={styles.breadcrumb} aria-label="Migas de pan">
          <Link href="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <Link href="/tesis">Tesis</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Ficha</span>
        </nav>

        {item.isDemo ? (
          <aside className={styles.detailDemoNotice}>
            <strong>Registro ilustrativo</strong>
            <span>
              Título y autoría ficticios. Todas las fichas de muestra usan el mismo PDF de prueba.
            </span>
          </aside>
        ) : null}

        <article className={styles.detailGrid}>
          <div className={styles.detailVisual}>
            <div
              className={styles.detailCover}
              data-tone={String((item.title.length % 5) + 1)}
              aria-hidden="true"
            >
              <span>TRABAJO DE GRADO</span>
              <strong>TESIS</strong>
              <i />
              <small>{item.year}</small>
            </div>
            <p>Ficha bibliográfica</p>
          </div>

          <div className={styles.detailContent}>
            <p className={styles.detailFaculty}>{item.faculty}</p>
            <h1>{item.title}</h1>

            <dl className={styles.metadata}>
              <div>
                <dt>
                  <GraduationCap aria-hidden="true" /> Autoría
                </dt>
                <dd>{item.authors.join(", ")}</dd>
              </div>
              <div>
                <dt>
                  <FileText aria-hidden="true" /> Año
                </dt>
                <dd>{item.year}</dd>
              </div>
              <div>
                <dt>
                  <BookOpen aria-hidden="true" /> {item.career ? "Carrera" : "Área académica"}
                </dt>
                <dd>{item.career ?? item.faculty}</dd>
              </div>
            </dl>

            <section className={styles.abstractBlock} aria-labelledby="abstract-title">
              <h2 id="abstract-title">Resumen</h2>
              <p>{item.abstract}</p>
            </section>
            <section className={styles.keywordBlock} aria-labelledby="keyword-title">
              <h2 id="keyword-title">Palabras clave</h2>
              <ul>
                {item.keywords.map((keyword) => (
                  <li key={keyword}>{keyword}</li>
                ))}
              </ul>
            </section>

            <div className={styles.detailActions}>
              <Link href="/tesis">
                <ArrowLeft aria-hidden="true" /> Volver a la colección
              </Link>
              {!item.isDemo || thesisPreviewEnabled() ? (
                <a href={`/api/access/theses/${encodeURIComponent(item.slug)}`}>
                  {item.isDemo
                    ? "Consultar PDF de muestra en R2"
                    : item.hasStoredDocument
                      ? "Consultar documento en R2"
                      : "Consultar documento"}{" "}
                  <LockKeyhole aria-hidden="true" />
                  <span className="sr-only">
                    {" "}
                    (requiere acceso institucional; destino externo{" "}
                    {item.isDemo || item.hasStoredDocument ? "Cloudflare R2" : "Acervo UAM"})
                  </span>
                </a>
              ) : null}
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}

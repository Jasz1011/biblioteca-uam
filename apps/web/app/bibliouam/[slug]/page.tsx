import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowLeft, BookOpen, FileText, GraduationCap, LockKeyhole } from "lucide-react";
import { ApiClientError, materialLabels, type CollectionRecord } from "@biblioteca-uam/contracts";
import styles from "../../tesis/theses.module.css";
import { apiData } from "@/lib/api";
import { authorizedRepositoryUrl } from "@/lib/external-destination";
import { repositoryUrl } from "@/lib/official-content";
import { FacultyCover } from "../../tesis/faculty-cover";

export const dynamic = "force-dynamic";

const fetchThesis = cache((slug: string) =>
  apiData<CollectionRecord>(`/collection/${encodeURIComponent(slug)}`)
);

async function getThesis(slug: string): Promise<CollectionRecord> {
  let item: CollectionRecord;

  try {
    item = await fetchThesis(slug);
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      notFound();
    }
    throw error;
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
    description: item.abstract,
    alternates: { canonical: `/bibliouam/${slug}` }
  };
}

export default async function BiblioUamDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getThesis(slug);
  const material = materialLabels[item.materialType ?? "THESIS"];
  const source = authorizedRepositoryUrl(item.sourceUrl, repositoryUrl);

  return (
    <div className={`${styles.page} ${styles.detailPage}`}>
      <main className={`site-container ${styles.detail}`}>
        <nav className={styles.breadcrumb} aria-label="Migas de pan">
          <Link href="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <Link href="/bibliouam">BiblioUAM</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Ficha</span>
        </nav>

        <article className={styles.detailGrid}>
          <div className={styles.detailVisual}>
            <FacultyCover
              faculty={item.faculty}
              year={item.year}
              materialType={item.materialType}
              large
            />
            <p>Ficha bibliográfica</p>
          </div>

          <div className={styles.detailContent}>
            <p className={styles.detailFaculty}>{item.faculty}</p>
            <h1>{item.title}</h1>

            <dl className={styles.metadata}>
              {item.materialType && item.materialType !== "THESIS" ? (
                <div>
                  <dt>
                    <BookOpen aria-hidden="true" /> Tipo
                  </dt>
                  <dd>{material}</dd>
                </div>
              ) : null}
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
              <Link href="/bibliouam">
                <ArrowLeft aria-hidden="true" /> Volver a la colección
              </Link>
              {item.hasStoredDocument ? (
                <a href={`/api/access/theses/${encodeURIComponent(item.slug)}`}>
                  {item.documentStorage === "PRIVATE"
                    ? "Descargar PDF"
                    : "Consultar documento en R2"}{" "}
                  <LockKeyhole aria-hidden="true" />
                  <span className="sr-only">
                    {" "}
                    (requiere acceso institucional
                    {item.documentStorage === "PRIVATE" ? "" : "; destino externo Cloudflare R2"})
                  </span>
                </a>
              ) : source ? (
                <a href={source.href} target="_blank" rel="noopener noreferrer">
                  Ver ficha en Acervo UAM <span className="sr-only">(abre una nueva pestaña)</span>
                </a>
              ) : (
                <span>Esta ficha no tiene un documento disponible en BiblioUAM.</span>
              )}
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}

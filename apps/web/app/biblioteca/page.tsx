import type { Metadata } from "next";
import Image from "next/image";
import { ErrorState } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { PageContent } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "La Biblioteca",
  description: "Conocé la misión y el propósito de la Biblioteca Pablo Antonio Cuadra.",
  alternates: { canonical: "/biblioteca" }
};

export default async function BibliotecaPage() {
  try {
    const page = await apiData<PageContent>("/content/pages/biblioteca");
    return (
      <PageShell eyebrow="Sobre nosotros" title={page.title} description={page.summary}>
        <div className="about-photo">
          <Image
            src="/images/uam-library/club-de-lectura.jpg"
            alt="Comunidad UAM compartiendo una sesión de lectura en la biblioteca"
            fill
            sizes="(max-width: 850px) 100vw, 72vw"
          />
          <span>Biblioteca Pablo Antonio Cuadra</span>
        </div>
        <div className="article-layout">
          <article className="prose">
            <p className="prose-lead">{page.body}</p>
            <h2>Nuestro propósito</h2>
            <p>
              Conectar a cada persona con información relevante, espacios de aprendizaje y
              orientación experta para fortalecer la docencia, la investigación y la formación
              integral.
            </p>
            <h2>Una biblioteca que se vive</h2>
            <p>
              Además de preservar y facilitar colecciones, la Biblioteca promueve talleres,
              encuentros de lectura, asesorías y espacios para el trabajo individual y colaborativo.
            </p>
          </article>
          <aside className="article-aside">
            <strong>Más que colecciones</strong>
            <p>
              Catálogo bibliográfico, recursos digitales, producción académica, formación y
              acompañamiento para toda la comunidad UAM.
            </p>
          </aside>
        </div>
      </PageShell>
    );
  } catch {
    return (
      <PageShell title="La Biblioteca" description="Información institucional">
        <ErrorState>No pudimos cargar esta sección. Intentá nuevamente en unos minutos.</ErrorState>
      </PageShell>
    );
  }
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { Thesis } from "@/lib/types";

export const dynamic = "force-dynamic";
export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const item = await apiData<Thesis>(`/theses/${encodeURIComponent(slug)}`);
    return {
      title: item.title,
      description: item.abstract,
      alternates: { canonical: `/tesis/${slug}` }
    };
  } catch {
    return { title: "Tesis" };
  }
}
export default async function ThesisDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let item: Thesis;
  try {
    item = await apiData<Thesis>(`/theses/${encodeURIComponent(slug)}`);
  } catch {
    notFound();
  }
  return (
    <PageShell
      eyebrow={`${item.faculty} · ${item.year}`}
      title={item.title}
      description={item.abstract}
    >
      <div className="article-layout">
        <article className="prose">
          <h2>Resumen</h2>
          <p>{item.abstract}</p>
          <h2>Autoría</h2>
          <p>{item.authors.join(", ")}</p>
          <h2>Palabras clave</h2>
          <div className="meta-row">
            {item.keywords.map((keyword) => (
              <Badge key={keyword}>{keyword}</Badge>
            ))}
          </div>
          <div className="action-row">
            <a className="ui-link ui-link--button" href={item.sourceUrl}>
              Consultar repositorio oficial
            </a>
            <Link className="ui-link" href="/tesis">
              Volver a tesis
            </Link>
          </div>
        </article>
        <aside className="article-aside">
          <strong>Registro demostrativo</strong>
          <p>
            Esta referencia no representa una tesis real. Consultá el repositorio institucional para
            encontrar documentos académicos publicados por la UAM.
          </p>
        </aside>
      </div>
    </PageShell>
  );
}

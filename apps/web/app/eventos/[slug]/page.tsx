import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { LibraryEvent } from "@/lib/types";

export const dynamic = "force-dynamic";
export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const item = await apiData<LibraryEvent>(`/events/${encodeURIComponent(slug)}`);
    return {
      title: item.title,
      description: item.summary,
      alternates: { canonical: `/eventos/${slug}` }
    };
  } catch {
    return { title: "Evento" };
  }
}
export default async function EventDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let item: LibraryEvent;
  try {
    item = await apiData<LibraryEvent>(`/events/${encodeURIComponent(slug)}`);
  } catch {
    notFound();
  }
  const date = new Intl.DateTimeFormat("es-NI", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "America/Managua"
  }).format(new Date(item.startsAt));
  return (
    <PageShell eyebrow="Evento" title={item.title} description={item.summary}>
      <div className="article-layout">
        <article className="prose">
          <div className="meta-row">
            <Badge>{date}</Badge>
            <span>{item.location}</span>
          </div>
          <p className="prose-lead">{item.body}</p>
          <div className="action-row">
            <Link className="ui-link" href="/eventos">
              Volver a eventos
            </Link>
          </div>
        </article>
        <aside className="article-aside">
          <strong>Antes de asistir</strong>
          <p>
            La agenda de esta versión es preliminar. Confirmá fecha, hora y disponibilidad con la
            Biblioteca.
          </p>
        </aside>
      </div>
    </PageShell>
  );
}

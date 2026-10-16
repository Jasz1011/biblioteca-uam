import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ApiClientError } from "@biblioteca-uam/contracts";
import { Badge } from "@biblioteca-uam/ui";
import { Article, PageNote, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { LibraryEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

type PublicLibraryEvent = LibraryEvent & { isDevelopmentSeed?: boolean };

const eventDateTimeFormatter = new Intl.DateTimeFormat("es-NI", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "America/Managua"
});

const fetchLibraryEvent = cache((slug: string) =>
  apiData<PublicLibraryEvent>(`/events/${encodeURIComponent(slug)}`)
);

async function getPublishedEvent(slug: string): Promise<PublicLibraryEvent> {
  let item: PublicLibraryEvent;

  try {
    item = await fetchLibraryEvent(slug);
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
  const item = await getPublishedEvent(slug);

  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: `/eventos/${slug}` }
  };
}

export default async function EventDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getPublishedEvent(slug);
  const date = eventDateTimeFormatter.format(new Date(item.startsAt));

  return (
    <PageShell eyebrow="Evento" title={item.title} description={item.summary} variant="article">
      <Article>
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
      </Article>
      <PageNote title="Antes de asistir">
        <p>Confirmá cualquier requisito o cambio de disponibilidad con el equipo de Biblioteca.</p>
        <Link href="/contacto">Contactar a la Biblioteca</Link>
      </PageNote>
    </PageShell>
  );
}

import type { Metadata } from "next";
import { EmptyState, ErrorState, EventCard } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import type { LibraryEvent } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Eventos",
  description: "Agenda de actividades, talleres e inducciones de la Biblioteca UAM.",
  alternates: { canonical: "/eventos" }
};
export default async function EventsPage() {
  try {
    const items = await apiData<LibraryEvent[]>("/events");
    return (
      <PageShell
        eyebrow="Agenda"
        title="Aprender también es encontrarnos"
        description="Talleres, inducciones y actividades publicadas por el equipo de Biblioteca."
      >
        {items.length ? (
          <div className="card-grid">
            {items.map((item) => (
              <EventCard
                key={item.id}
                eyebrow={new Intl.DateTimeFormat("es-NI", {
                  dateStyle: "long",
                  timeZone: "America/Managua"
                }).format(new Date(item.startsAt))}
                title={item.title}
                description={item.summary}
                href={`/eventos/${item.slug}`}
                meta={item.location}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No hay eventos programados">
            Consultá nuevamente más adelante.
          </EmptyState>
        )}
      </PageShell>
    );
  } catch {
    return (
      <PageShell title="Eventos" description="Agenda de la biblioteca">
        <ErrorState>No fue posible obtener la agenda.</ErrorState>
      </PageShell>
    );
  }
}

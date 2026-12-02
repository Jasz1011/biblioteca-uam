import type { Metadata } from "next";
import { ErrorState } from "@biblioteca-uam/ui";
import { EmptyShelf, Gateway, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { communitySectionLinks, officialCalendarUrl } from "@/lib/official-content";
import type { LibraryEvent } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Eventos",
  description: "Agenda de actividades, talleres e inducciones de la Biblioteca UAM.",
  alternates: { canonical: "/eventos" }
};

type PublicLibraryEvent = LibraryEvent & { isDevelopmentSeed?: boolean };

const eventDateFormatter = new Intl.DateTimeFormat("es-NI", {
  dateStyle: "long",
  timeZone: "America/Managua"
});

function EmptyEvents() {
  return (
    <EmptyShelf title="No hay eventos cargados en este portal">
      Consultá el calendario en Biblioteca UAM.
    </EmptyShelf>
  );
}

function CalendarSource() {
  return (
    <Gateway
      title="Calendario de Biblioteca UAM"
      description="Agenda publicada en el sitio de la Biblioteca."
      primary={{
        label: "Abrir calendario en Biblioteca UAM",
        href: officialCalendarUrl,
        external: true
      }}
    />
  );
}

export default async function EventsPage() {
  try {
    const items = await apiData<PublicLibraryEvent[]>("/events");
    const publishedEvents = items.filter((item) => !item.isDevelopmentSeed);

    return (
      <PageShell
        title="Eventos de la Biblioteca"
        description="Agenda de la Biblioteca Pablo Antonio Cuadra."
        sectionLinks={communitySectionLinks}
        variant="directory"
      >
        {publishedEvents.length ? (
          <PageSection title="Eventos publicados">
            <LinkLedger
              label="Eventos de Biblioteca"
              items={publishedEvents.map((item) => ({
                meta: eventDateFormatter.format(new Date(item.startsAt)),
                title: item.title,
                description: `${item.summary} · ${item.location}`,
                href: `/eventos/${item.slug}`,
                action: "Ver detalles"
              }))}
            />
          </PageSection>
        ) : (
          <EmptyEvents />
        )}
        <CalendarSource />
      </PageShell>
    );
  } catch {
    return (
      <PageShell
        title="Eventos de la Biblioteca"
        description="Agenda de la Biblioteca Pablo Antonio Cuadra."
        sectionLinks={communitySectionLinks}
        variant="directory"
      >
        <ErrorState>
          No pudimos cargar los eventos del portal. Consultá el calendario de Biblioteca UAM o volvé
          a cargar esta página.
        </ErrorState>
        <CalendarSource />
      </PageShell>
    );
  }
}

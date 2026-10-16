import type { Metadata } from "next";
import { ErrorState } from "@biblioteca-uam/ui";
import { EmptyShelf, Gateway, LinkLedger, PageSection, PageShell } from "@/components/page-shell";
import { apiData } from "@/lib/api";
import { communitySectionLinks, officialLibraryUrl, trainingFormUrl } from "@/lib/official-content";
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
    <>
      <EmptyShelf title="No hay eventos oficiales publicados">
        La agenda aparecerá aquí cuando la Biblioteca publique una actividad confirmada.
      </EmptyShelf>
      <Gateway
        eyebrow="Formación de usuarios"
        title="Capacitaciones y talleres"
        description="La Biblioteca recibe solicitudes de capacitación sobre bases de datos por suscripción, Normas APA y gestores bibliográficos."
        primary={{
          label: "Solicitar una capacitación",
          href: trainingFormUrl,
          external: true
        }}
        secondary={{
          label: "Visitar Biblioteca UAM",
          href: officialLibraryUrl,
          external: true
        }}
      />
    </>
  );
}

export default async function EventsPage() {
  try {
    const items = await apiData<PublicLibraryEvent[]>("/events");
    const publishedEvents = items.filter((item) => !item.isDevelopmentSeed);

    return (
      <PageShell
        eyebrow="Agenda"
        title="Eventos de la Biblioteca"
        description="Actividades, talleres e inducciones publicados por el equipo de Biblioteca."
        sectionLinks={communitySectionLinks}
        variant="directory"
      >
        {publishedEvents.length ? (
          <PageSection
            eyebrow="Programación confirmada"
            title="Próximas actividades"
            description="Fecha, lugar y detalles publicados por Biblioteca."
          >
            <LinkLedger
              label="Próximos eventos de Biblioteca"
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
      </PageShell>
    );
  } catch {
    return (
      <PageShell
        eyebrow="Agenda"
        title="Eventos de la Biblioteca"
        description="Actividades, talleres e inducciones publicados por el equipo de Biblioteca."
        sectionLinks={communitySectionLinks}
        variant="directory"
      >
        <ErrorState>No fue posible obtener la agenda.</ErrorState>
      </PageShell>
    );
  }
}

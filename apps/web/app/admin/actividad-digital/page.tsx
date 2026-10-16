import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OperationsError } from "@/components/operations-error";
import {
  DemoDataNotice,
  OperationsEmpty,
  OperationsPageHeader,
  OperationsStatus
} from "@/components/operations-ui";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/auth";
import {
  formatOperationsDateTime,
  type DigitalAccessData,
  type DigitalAccessEvent,
  type OperationsEnvelope
} from "@/lib/operations";

export const metadata: Metadata = { title: "Actividad digital" };

function outcomeStatus(outcome: DigitalAccessEvent["outcome"]) {
  switch (outcome) {
    case "SUCCESS":
      return <OperationsStatus tone="success">Sesión iniciada</OperationsStatus>;
    case "REDIRECTED":
      return <OperationsStatus tone="neutral">Redirigido</OperationsStatus>;
    case "UNAVAILABLE":
      return <OperationsStatus tone="danger">No disponible</OperationsStatus>;
  }
}

export default async function DigitalAccessPage() {
  const session = await getSession();
  if (!session?.roles.includes("library_operator")) redirect("/admin/editorial");

  try {
    const response = await adminApi<OperationsEnvelope<DigitalAccessData>>(
      "operations/digital-access"
    );
    const { items, summary, total } = response.data;

    return (
      <>
        <OperationsPageHeader
          eyebrow="Portal digital"
          title="Actividad iniciada desde la biblioteca"
          description="Eventos observables dentro de este portal: inicios de sesión y redirecciones hacia recursos. No se interpreta como uso confirmado dentro de plataformas externas."
        />
        <DemoDataNotice mode={response.meta.dataMode} generatedAt={response.meta.generatedAt} />

        <dl className="operations-section-summary" aria-label="Resumen de actividad digital">
          <div>
            <dt>Sesiones iniciadas hoy</dt>
            <dd>{summary.sessionsToday}</dd>
          </div>
          <div>
            <dt>Accesos iniciados hoy</dt>
            <dd>{summary.accessIntentsToday}</dd>
          </div>
          <div>
            <dt>Eventos disponibles</dt>
            <dd>{total}</dd>
          </div>
        </dl>

        {items.length ? (
          <>
            <p className="operations-table-note">
              Mostrando {items.length} de {total} eventos recientes
            </p>
            <div className="operations-table-wrap">
              <table className="operations-table">
                <caption className="sr-only">Actividad digital reciente en el portal</caption>
                <thead>
                  <tr>
                    <th>Fecha y hora</th>
                    <th>Identidad protegida</th>
                    <th>Evento observable</th>
                    <th>Destino</th>
                    <th>Resultado</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((event) => (
                    <tr key={event.id}>
                      <td>
                        <time dateTime={event.occurredAt}>
                          {formatOperationsDateTime(event.occurredAt)}
                        </time>
                      </td>
                      <td>
                        <strong>{event.displayLabel}</strong>
                        <small>Referencia protegida</small>
                      </td>
                      <td>
                        {event.kind === "LOGIN_SUCCESS" ? "Inicio de sesión" : "Acceso iniciado"}
                      </td>
                      <td>
                        <strong>{event.destinationLabel || "Portal Biblioteca UAM"}</strong>
                        <small>{event.destinationCategory || "Acceso institucional"}</small>
                      </td>
                      <td>{outcomeStatus(event.outcome)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <OperationsEmpty>No hay actividad digital registrada en el período.</OperationsEmpty>
        )}
      </>
    );
  } catch {
    return (
      <>
        <OperationsPageHeader
          eyebrow="Portal digital"
          title="Actividad digital"
          description="Eventos iniciados desde el portal de la Biblioteca."
        />
        <OperationsError />
      </>
    );
  }
}

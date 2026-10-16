import type { Metadata } from "next";
import Link from "next/link";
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
  formatOperationsTime,
  type OperationsEnvelope,
  type OperationsOverview,
  type Visit
} from "@/lib/operations";

export const metadata: Metadata = { title: "Resumen de operaciones" };

function visitStatus(result: Visit["result"]) {
  if (result === "VERIFIED") return <OperationsStatus tone="success">Verificada</OperationsStatus>;
  if (result === "MANUAL_REVIEW")
    return <OperationsStatus tone="warning">Revisión manual</OperationsStatus>;
  return <OperationsStatus tone="danger">No validada</OperationsStatus>;
}

export default async function AdminPage() {
  const session = await getSession();
  if (!session?.roles.includes("library_operator")) redirect("/admin/editorial");

  try {
    const response = await adminApi<OperationsEnvelope<OperationsOverview>>("operations/overview");
    const { metrics, recentVisits, recentDigitalAccess, kioskSummary } = response.data;

    return (
      <>
        <OperationsPageHeader
          eyebrow="Centro de Operaciones"
          title="La biblioteca, de un vistazo"
          description="Una lectura práctica de la recepción física y los accesos iniciados desde el portal. Las cifras describen registros, no ocupación en tiempo real."
        />
        <DemoDataNotice mode={response.meta.dataMode} generatedAt={response.meta.generatedAt} />

        <dl className="operations-metrics" aria-label="Resumen del día">
          <div>
            <dt>Visitas registradas hoy</dt>
            <dd>{metrics.visitsToday}</dd>
          </div>
          <div>
            <dt>Sesiones iniciadas en el portal</dt>
            <dd>{metrics.portalSessionsToday}</dd>
          </div>
          <div>
            <dt>Accesos iniciados</dt>
            <dd>{metrics.accessIntentsToday}</dd>
          </div>
          <div>
            <dt>Solicitudes Koha pendientes</dt>
            <dd
              className={
                metrics.pendingCirculationRequests === null
                  ? "operations-metric--unavailable"
                  : undefined
              }
            >
              {metrics.pendingCirculationRequests ?? "No disponible"}
            </dd>
          </div>
        </dl>

        <div className="operations-dashboard-grid">
          <section className="operations-panel" aria-labelledby="recent-visits-title">
            <header className="operations-panel__header">
              <div>
                <h2 id="recent-visits-title">Últimos registros en recepción</h2>
                <p>Referencias protegidas; nunca CIF ni imágenes del carnet.</p>
              </div>
              <Link href="/admin/visitas">Ver registro</Link>
            </header>
            {recentVisits.length ? (
              <ol className="operations-ledger">
                {recentVisits.map((visit) => (
                  <li key={visit.id}>
                    <div>
                      <strong>{visit.displayLabel}</strong>
                      <p>
                        {visit.kioskName} ·{" "}
                        {visit.method === "OCR" ? "Lectura OCR" : "Registro manual"}
                      </p>
                    </div>
                    <div className="operations-ledger__meta">
                      {visitStatus(visit.result)}
                      <time dateTime={visit.occurredAt}>
                        {formatOperationsTime(visit.occurredAt)}
                      </time>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <OperationsEmpty>No hay visitas registradas en el período.</OperationsEmpty>
            )}
          </section>

          <div className="operations-dashboard-stack">
            <section
              className="operations-panel operations-panel--quiet"
              aria-labelledby="koha-summary-title"
            >
              <header className="operations-panel__header">
                <div>
                  <h2 id="koha-summary-title">Solicitudes en Koha</h2>
                  <p>Integración institucional pendiente.</p>
                </div>
                <Link href="/admin/solicitudes">Ver estado</Link>
              </header>
              <div className="operations-integration-mini">
                <OperationsStatus tone="warning">Sin configurar</OperationsStatus>
                <p>No se presentan conteos ni solicitudes ficticias.</p>
              </div>
            </section>

            <section
              className="operations-panel operations-panel--quiet"
              aria-labelledby="kiosk-summary-title"
            >
              <header className="operations-panel__header">
                <div>
                  <h2 id="kiosk-summary-title">Puntos de registro</h2>
                  <p>{kioskSummary.total} dispositivos configurados.</p>
                </div>
                <Link href="/admin/dispositivos">Ver estado</Link>
              </header>
              <dl className="operations-summary-list">
                <div>
                  <dt>En línea</dt>
                  <dd>{kioskSummary.online}</dd>
                </div>
                <div>
                  <dt>Requieren atención</dt>
                  <dd>{kioskSummary.attention}</dd>
                </div>
                <div>
                  <dt>Sin conexión</dt>
                  <dd>{kioskSummary.offline}</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>

        <section
          className="operations-panel operations-panel--quiet operations-dashboard-activity"
          aria-labelledby="digital-activity-title"
        >
          <header className="operations-panel__header">
            <div>
              <h2 id="digital-activity-title">Actividad digital reciente</h2>
              <p>Sesiones del portal e intenciones de acceso a recursos externos.</p>
            </div>
            <Link href="/admin/actividad-digital">Ver actividad</Link>
          </header>
          {recentDigitalAccess.length ? (
            <ol className="operations-ledger">
              {recentDigitalAccess.map((event) => (
                <li key={event.id}>
                  <div>
                    <strong>{event.displayLabel}</strong>
                    <p>
                      {event.kind === "LOGIN_SUCCESS" ? "Sesión iniciada" : "Acceso iniciado"}
                      {event.destinationLabel ? ` · ${event.destinationLabel}` : ""}
                    </p>
                  </div>
                  <time dateTime={event.occurredAt}>{formatOperationsTime(event.occurredAt)}</time>
                </li>
              ))}
            </ol>
          ) : (
            <OperationsEmpty>No hay actividad digital registrada en el período.</OperationsEmpty>
          )}
        </section>
      </>
    );
  } catch {
    return (
      <>
        <OperationsPageHeader
          eyebrow="Centro de Operaciones"
          title="La biblioteca, de un vistazo"
          description="Resumen de la operación diaria."
        />
        <OperationsError />
      </>
    );
  }
}

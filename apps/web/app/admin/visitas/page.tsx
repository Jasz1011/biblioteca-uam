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
  type OperationsEnvelope,
  type Visit,
  type VisitsData
} from "@/lib/operations";

export const metadata: Metadata = { title: "Recepción y visitas" };

function resultStatus(result: Visit["result"]) {
  switch (result) {
    case "VERIFIED":
      return <OperationsStatus tone="success">Verificada</OperationsStatus>;
    case "MANUAL_REVIEW":
      return <OperationsStatus tone="warning">Revisión manual</OperationsStatus>;
    case "REJECTED":
      return <OperationsStatus tone="danger">No validada</OperationsStatus>;
  }
}

export default async function VisitsPage() {
  const session = await getSession();
  if (!session?.roles.includes("library_operator")) redirect("/admin/editorial");

  try {
    const response = await adminApi<OperationsEnvelope<VisitsData>>("operations/visits");
    const { items, summary, total } = response.data;

    return (
      <>
        <OperationsPageHeader
          eyebrow="Recepción"
          title="Registro de visitas"
          description="Entradas registradas desde los puntos de recepción. Este módulo no calcula cuántas personas permanecen dentro de la biblioteca."
        />
        <DemoDataNotice mode={response.meta.dataMode} generatedAt={response.meta.generatedAt} />

        <dl className="operations-section-summary" aria-label="Resumen de visitas">
          <div>
            <dt>Visitas registradas hoy</dt>
            <dd>{summary.today}</dd>
          </div>
          <div>
            <dt>Verificadas hoy</dt>
            <dd>{summary.verified}</dd>
          </div>
          <div>
            <dt>Para revisión manual hoy</dt>
            <dd>{summary.manualReview}</dd>
          </div>
          <div>
            <dt>Registros en la consulta</dt>
            <dd>{total}</dd>
          </div>
        </dl>

        {items.length ? (
          <>
            <p className="operations-table-note">
              Mostrando {items.length} de {total} registros recientes
            </p>
            <div className="operations-table-wrap">
              <table className="operations-table">
                <caption className="sr-only">Registro reciente de visitas a la biblioteca</caption>
                <thead>
                  <tr>
                    <th>Fecha y hora</th>
                    <th>Identidad protegida</th>
                    <th>Punto de registro</th>
                    <th>Método</th>
                    <th>Resultado</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((visit) => (
                    <tr key={visit.id}>
                      <td>
                        <time dateTime={visit.occurredAt}>
                          {formatOperationsDateTime(visit.occurredAt)}
                        </time>
                      </td>
                      <td>
                        <strong>{visit.displayLabel}</strong>
                        <small>Referencia protegida</small>
                      </td>
                      <td>{visit.kioskName}</td>
                      <td>{visit.method === "OCR" ? "Lectura OCR" : "Registro manual"}</td>
                      <td>{resultStatus(visit.result)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <OperationsEmpty>No hay visitas registradas en el período disponible.</OperationsEmpty>
        )}
      </>
    );
  } catch {
    return (
      <>
        <OperationsPageHeader
          eyebrow="Recepción"
          title="Registro de visitas"
          description="Entradas registradas desde los puntos de recepción."
        />
        <OperationsError />
      </>
    );
  }
}

import type { Metadata } from "next";
import { OperationsError } from "@/components/operations-error";
import { OperationsEmpty, OperationsPageHeader } from "@/components/operations-ui";
import { adminApi } from "@/lib/admin-api";
import { formatOperationsDateTime } from "@/lib/operations";

export const metadata: Metadata = { title: "Auditoría" };
interface Audit {
  id: string;
  actorSubject: string;
  action: string;
  entityType: string;
  entityId: string;
  correlationId?: string | null;
  createdAt: string;
}

function humanize(value: string): string {
  return value
    .replaceAll("_", " ")
    .replaceAll(".", " · ")
    .replace(/^./, (letter) => letter.toUpperCase());
}

export default async function AuditPage() {
  try {
    const { data } = await adminApi<{ data: Audit[] }>("audit");
    return (
      <>
        <OperationsPageHeader
          eyebrow="Trazabilidad"
          title="Registro de auditoría"
          description="Acciones relevantes confirmadas por la API. Los identificadores técnicos permiten investigar un incidente sin exponer credenciales ni datos personales."
        />
        {data.length ? (
          <div className="operations-table-wrap">
            <table className="operations-table">
              <caption className="sr-only">Acciones administrativas recientes</caption>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Acción</th>
                  <th>Entidad</th>
                  <th>Actor</th>
                  <th>Correlación</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <time dateTime={item.createdAt}>
                        {formatOperationsDateTime(item.createdAt)}
                      </time>
                    </td>
                    <td>{humanize(item.action)}</td>
                    <td>
                      <strong>{humanize(item.entityType)}</strong>
                      <small>{item.entityId}</small>
                    </td>
                    <td>
                      <strong>Identidad protegida</strong>
                      <small>{item.actorSubject}</small>
                    </td>
                    <td>
                      <code>{item.correlationId ?? "—"}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <OperationsEmpty>Las acciones administrativas aparecerán aquí.</OperationsEmpty>
        )}
      </>
    );
  } catch {
    return (
      <>
        <OperationsPageHeader
          eyebrow="Trazabilidad"
          title="Registro de auditoría"
          description="Acciones relevantes confirmadas por la API."
        />
        <OperationsError title="No pudimos cargar el registro de auditoría" />
      </>
    );
  }
}

import type { Metadata } from "next";
import { EmptyState, ErrorState } from "@biblioteca-uam/ui";
import { adminApi } from "@/lib/admin-api";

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
export default async function AuditPage() {
  try {
    const { data } = await adminApi<{ data: Audit[] }>("audit");
    return (
      <>
        <div className="admin-title">
          <p className="ui-eyebrow">Trazabilidad</p>
          <h1>Auditoría editorial</h1>
          <p>Últimas cien mutaciones registradas por la API.</p>
        </div>
        {data.length ? (
          <div style={{ overflowX: "auto" }}>
            <table className="audit-table">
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
                      {new Intl.DateTimeFormat("es-NI", {
                        dateStyle: "short",
                        timeStyle: "short",
                        timeZone: "America/Managua"
                      }).format(new Date(item.createdAt))}
                    </td>
                    <td>{item.action}</td>
                    <td>
                      {item.entityType}
                      <br />
                      <small>{item.entityId}</small>
                    </td>
                    <td>{item.actorSubject}</td>
                    <td>{item.correlationId ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Sin acciones registradas">
            Las mutaciones editoriales aparecerán aquí.
          </EmptyState>
        )}
      </>
    );
  } catch {
    return (
      <>
        <div className="admin-title">
          <h1>Auditoría</h1>
        </div>
        <ErrorState>No fue posible cargar la bitácora.</ErrorState>
      </>
    );
  }
}

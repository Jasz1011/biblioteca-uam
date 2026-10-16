import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OperationsError } from "@/components/operations-error";
import { OperationsPageHeader, OperationsStatus } from "@/components/operations-ui";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/auth";
import type { CirculationRequestsData, OperationsEnvelope } from "@/lib/operations";

export const metadata: Metadata = { title: "Solicitudes Koha" };

export default async function CirculationRequestsPage() {
  const session = await getSession();
  if (!session?.roles.includes("library_operator")) redirect("/admin/editorial");

  try {
    const response = await adminApi<OperationsEnvelope<CirculationRequestsData>>(
      "operations/circulation-requests"
    );
    const { integrationStatus } = response.data;

    return (
      <>
        <OperationsPageHeader
          eyebrow="Sistema bibliotecario externo"
          title="Solicitudes realizadas en Koha"
          description="Koha seguirá siendo la fuente de verdad para solicitudes, préstamos y circulación. Este portal no replica ni decide esas operaciones."
        />

        <section className="operations-integration-state" aria-labelledby="koha-state-title">
          <div className="operations-integration-state__spine" aria-hidden="true">
            KOHA
          </div>
          <div>
            <OperationsStatus tone="warning">Integración pendiente</OperationsStatus>
            <h2 id="koha-state-title">{integrationStatus.label}</h2>
            <p>
              Todavía no existe un contrato institucional configurado para consultar solicitudes.
              Por eso no mostramos conteos, filas ficticias ni acciones de aprobar o rechazar.
            </p>
            <dl>
              <div>
                <dt>Solicitudes pendientes</dt>
                <dd>No disponible</dd>
              </div>
              <div>
                <dt>Decisiones</dt>
                <dd>Se realizan en Koha</dd>
              </div>
              <div>
                <dt>Última consulta</dt>
                <dd>No configurada</dd>
              </div>
            </dl>
          </div>
        </section>

        <aside className="operations-boundary-note">
          <strong>Límite operativo claro</strong>
          <p>
            Cuando la UAM habilite la API o mecanismo institucional, este espacio podrá presentar
            una vista de seguimiento de solo lectura. Cualquier cambio deberá confirmarse primero en
            Koha y conservar trazabilidad, sin construir un motor local de circulación.
          </p>
          <p>Estado de integración verificado por la API</p>
        </aside>
      </>
    );
  } catch {
    return (
      <>
        <OperationsPageHeader
          eyebrow="Sistema bibliotecario externo"
          title="Solicitudes realizadas en Koha"
          description="Estado de la futura integración institucional."
        />
        <OperationsError title="No pudimos consultar el estado de la integración" />
      </>
    );
  }
}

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
  type KioskDevice,
  type KiosksData,
  type OperationsEnvelope
} from "@/lib/operations";

export const metadata: Metadata = { title: "Dispositivos" };

function deviceStatus(status: KioskDevice["status"]) {
  switch (status) {
    case "ONLINE":
      return <OperationsStatus tone="success">En línea</OperationsStatus>;
    case "ATTENTION":
      return <OperationsStatus tone="warning">Requiere atención</OperationsStatus>;
    case "OFFLINE":
      return <OperationsStatus tone="danger">Sin conexión</OperationsStatus>;
  }
}

export default async function DevicesPage() {
  const session = await getSession();
  if (!session?.roles.includes("library_operator")) redirect("/admin/editorial");

  try {
    const response = await adminApi<OperationsEnvelope<KiosksData>>("operations/kiosks");
    const { items, summary } = response.data;

    return (
      <>
        <OperationsPageHeader
          eyebrow="Infraestructura"
          title="Puntos de registro"
          description="Estado reportado por los dispositivos de recepción. La vista no activa cámara, OCR ni almacenamiento desde el navegador."
        />
        <DemoDataNotice mode={response.meta.dataMode} generatedAt={response.meta.generatedAt} />

        <dl className="operations-section-summary" aria-label="Resumen de dispositivos">
          <div>
            <dt>En línea</dt>
            <dd>{summary.online}</dd>
          </div>
          <div>
            <dt>Requieren atención</dt>
            <dd>{summary.attention}</dd>
          </div>
          <div>
            <dt>Sin conexión</dt>
            <dd>{summary.offline}</dd>
          </div>
          <div>
            <dt>Configurados</dt>
            <dd>{summary.total}</dd>
          </div>
        </dl>

        {items.length ? (
          <div className="operations-device-list">
            {items.map((device) => (
              <article
                className="operations-device-row"
                data-status={device.status}
                key={device.id}
              >
                <div>
                  <h2>{device.name}</h2>
                  <p>
                    {device.location} · Código {device.code}
                  </p>
                </div>
                <div className="operations-device-row__meta">
                  {deviceStatus(device.status)}
                  {device.lastSeenAt ? (
                    <time dateTime={device.lastSeenAt}>
                      Última señal: {formatOperationsDateTime(device.lastSeenAt)}
                    </time>
                  ) : (
                    <span>Sin señal registrada</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <OperationsEmpty>No hay dispositivos configurados.</OperationsEmpty>
        )}
      </>
    );
  } catch {
    return (
      <>
        <OperationsPageHeader
          eyebrow="Infraestructura"
          title="Puntos de registro"
          description="Estado de los dispositivos de recepción."
        />
        <OperationsError />
      </>
    );
  }
}

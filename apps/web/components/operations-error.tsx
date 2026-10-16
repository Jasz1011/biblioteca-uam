"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

export function OperationsError({
  title = "No pudimos cargar esta información"
}: {
  title?: string;
}) {
  const router = useRouter();

  return (
    <div className="operations-error" role="alert">
      <RefreshCw aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>No fue posible consultar la API. Podés intentar nuevamente sin perder cambios.</p>
        <button type="button" onClick={() => router.refresh()}>
          Volver a intentar
        </button>
      </div>
    </div>
  );
}

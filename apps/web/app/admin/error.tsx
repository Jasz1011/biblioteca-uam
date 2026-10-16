"use client";

import { RefreshCw } from "lucide-react";

export default function AdminError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="operations-error" role="alert">
      <RefreshCw aria-hidden="true" />
      <div>
        <strong>El Centro de Operaciones no pudo completar esta vista</strong>
        <p>El error fue contenido y no se perdió información.</p>
        <button type="button" onClick={reset}>
          Volver a intentar
        </button>
      </div>
    </div>
  );
}

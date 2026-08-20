"use client";

import { Button, ErrorState } from "@biblioteca-uam/ui";

export default function GlobalError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="site-container page-content">
      <ErrorState>
        Ocurrió un error inesperado. Podés intentarlo nuevamente sin perder tu sesión.
      </ErrorState>
      <div className="action-row">
        <Button onClick={reset}>Intentar de nuevo</Button>
      </div>
    </div>
  );
}

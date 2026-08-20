import Link from "next/link";
import { EmptyState } from "@biblioteca-uam/ui";

export default function NotFound() {
  return (
    <div className="site-container page-content">
      <EmptyState title="Esta página no está en el estante">
        La dirección puede haber cambiado o el contenido aún no está publicado.
      </EmptyState>
      <div className="action-row centered-actions">
        <Link className="ui-link ui-link--button" href="/">
          Volver al inicio
        </Link>
        <Link className="ui-link" href="/buscar">
          Buscar contenido
        </Link>
      </div>
    </div>
  );
}

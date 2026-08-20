import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenCheck, Search } from "lucide-react";
import { Badge } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Catálogo bibliográfico",
  description: "Buscá libros y materiales en el catálogo oficial de la Biblioteca UAM.",
  alternates: { canonical: "/catalogo" }
};

export default function CatalogPage() {
  return (
    <PageShell
      eyebrow="Catálogo"
      title="Los libros de la biblioteca, más cerca de tu búsqueda"
      description="Localizá títulos, autores y temas en el catálogo bibliográfico oficial de la Biblioteca Pablo Antonio Cuadra."
    >
      <div className="integration-panel">
        <div className="integration-panel__icon">
          <BookOpenCheck aria-hidden="true" />
        </div>
        <div>
          <Badge>Catálogo oficial</Badge>
          <h2>Buscá directamente en la colección bibliográfica</h2>
          <p className="prose">
            El catálogo abre en el sistema especializado de la Biblioteca. Ahí podés consultar
            registros, signaturas y la información disponible para localizar cada material.
          </p>
          <div className="action-row">
            <a className="ui-link ui-link--button" href="https://biblioteca.uam.edu.ni:8000/">
              <Search size={18} aria-hidden="true" /> Abrir catálogo
            </a>
            <Link className="ui-link" href="/contacto">
              Necesito ayuda para buscar
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

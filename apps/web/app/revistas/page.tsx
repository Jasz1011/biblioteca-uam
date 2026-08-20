import type { Metadata } from "next";
import { ArrowUpRight, Newspaper } from "lucide-react";
import { Badge } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Revistas UAM",
  description: "Acceso al portal oficial de revistas académicas de la Universidad Americana.",
  alternates: { canonical: "/revistas" }
};

export default function JournalsPage() {
  return (
    <PageShell
      eyebrow="Ciencia abierta"
      title="Revistas que ponen el conocimiento en circulación"
      description="Consultá las revistas científicas publicadas por la Universidad Americana y descubrí investigación de acceso abierto."
    >
      <div className="integration-panel">
        <div className="integration-panel__icon">
          <Newspaper aria-hidden="true" />
        </div>
        <div>
          <Badge>Acceso abierto</Badge>
          <h2>Portal de Revistas UAM</h2>
          <p className="prose">
            El portal especializado reúne números, artículos y archivos editoriales de las revistas
            académicas de la Universidad.
          </p>
          <div className="action-row">
            <a className="ui-link ui-link--button" href="https://portalderevistas.uam.edu.ni/">
              Visitar Portal de Revistas <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

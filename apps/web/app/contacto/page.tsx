import type { Metadata } from "next";
import { Clock3, MapPin, Phone } from "lucide-react";
import { Alert } from "@biblioteca-uam/ui";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Ubicación y canales públicos de la Biblioteca Pablo Antonio Cuadra.",
  alternates: { canonical: "/contacto" }
};
export default function ContactPage() {
  return (
    <PageShell
      eyebrow="Conversemos"
      title="Estamos para ayudarte a encontrar el siguiente paso"
      description="Visitá la Biblioteca Pablo Antonio Cuadra o comunicate por los canales de la Universidad Americana."
    >
      <div className="contact-grid">
        <article className="contact-card">
          <MapPin aria-hidden="true" />
          <h2>Visitanos</h2>
          <p>
            Costado noroeste Camino de Oriente
            <br />
            Managua, Nicaragua
          </p>
        </article>
        <article className="contact-card">
          <Phone aria-hidden="true" />
          <h2>Llamanos</h2>
          <p>
            <a href="tel:+50522783800">+505 2278-3800</a>
          </p>
        </article>
        <article className="contact-card">
          <Clock3 aria-hidden="true" />
          <h2>Horarios</h2>
          <p>
            Lunes y martes: 7:00 a. m.–7:00 p. m.
            <br />
            Miércoles a viernes: 7:00 a. m.–6:00 p. m.
            <br />
            Sábado: 8:00 a. m.–12:00 p. m.
          </p>
        </article>
      </div>
      <div className="section-alert">
        <Alert title="Antes de visitarnos">
          El horario puede variar en días feriados o actividades institucionales. Si necesitás una
          sala o asesoría especializada, comunicate con anticipación.
        </Alert>
      </div>
    </PageShell>
  );
}

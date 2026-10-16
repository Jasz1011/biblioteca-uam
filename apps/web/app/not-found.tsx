import { Gateway, PageShell } from "@/components/page-shell";

export default function NotFound() {
  return (
    <PageShell
      eyebrow="Página no encontrada"
      title="Esta página no está en el estante"
      description="La dirección puede haber cambiado o el contenido todavía no está disponible."
      variant="policy"
    >
      <Gateway
        eyebrow="Podés continuar"
        title="Volvamos a un punto conocido"
        description="Regresá a la portada o buscá entre los servicios, recursos y páginas verificadas de la Biblioteca UAM."
        primary={{ label: "Volver al inicio", href: "/" }}
        secondary={{ label: "Buscar en el portal", href: "/buscar" }}
      />
    </PageShell>
  );
}

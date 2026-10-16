import Image from "next/image";
import Link from "next/link";
import { AppFooter } from "@biblioteca-uam/ui";

export function SiteFooter() {
  return (
    <AppFooter>
      <div className="footer-v2">
        <div className="footer-v2__identity">
          <Image
            src="/images/uam-library/biblioteca-uam-logo-light.png"
            alt="Universidad Americana"
            width={1536}
            height={504}
          />
          <p>Biblioteca Pablo Antonio Cuadra</p>
        </div>
        <div>
          <h2>Biblioteca</h2>
          <Link href="/biblioteca">Nosotros</Link>
          <Link href="/modelo-y-reglamento">Modelo y reglamento</Link>
          <Link href="/servicios">Servicios</Link>
          <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
        </div>
        <div>
          <h2>Explorar</h2>
          <Link href="/busqueda">Acceso abierto</Link>
          <Link href="/material-bibliografico">Material bibliográfico</Link>
          <Link href="/bibliodrive">BiblioDrive</Link>
          <Link href="/catalogo">Catálogo bibliográfico</Link>
          <Link href="/boletines-y-estadisticas">Boletines y estadísticas</Link>
        </div>
        <div>
          <h2>Contáctanos</h2>
          <a href="tel:+50522783800">PBX: +(505) 2278-3800</a>
          <p>Costado noroeste Camino de Oriente</p>
          <p>Managua, Nicaragua</p>
        </div>
      </div>
      <div className="footer-v2__bottom">
        <span>© 2026 Universidad Americana</span>
        <div>
          <Link href="/accesibilidad">Accesibilidad</Link>
        </div>
      </div>
    </AppFooter>
  );
}

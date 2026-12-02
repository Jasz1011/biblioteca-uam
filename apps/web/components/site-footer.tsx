import Image from "next/image";
import Link from "next/link";
import { AppFooter } from "@biblioteca-uam/ui";
import { catalogUrl, repositoryUrl, trainingFormUrl } from "@/lib/official-content";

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
          <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
          <Link href="/capacitaciones-y-talleres">Capacitaciones y talleres</Link>
        </div>
        <div>
          <h2>Explorar</h2>
          <Link href="/busqueda">Acceso abierto</Link>
          <Link href="/material-bibliografico">Material bibliográfico</Link>
          <Link href="/bibliouam">BiblioUAM</Link>
          <a href={catalogUrl} target="_blank" rel="noopener noreferrer">
            Catálogo bibliográfico UAM ↗
          </a>
          <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
            Acervo UAM ↗
          </a>
          <Link href="/boletines-y-estadisticas">Boletines y estadísticas</Link>
        </div>
        <div>
          <h2>Contáctanos</h2>
          <a href="tel:+50522783800">PBX: +(505) 2278-3800</a>
          <p>Costado noroeste Camino de Oriente</p>
          <p>Managua, Nicaragua</p>
          <a href={trainingFormUrl} target="_blank" rel="noopener noreferrer">
            Servicio de Referencia (Microsoft Forms) ↗
          </a>
          <a href="https://www.zotero.org/" target="_blank" rel="noopener noreferrer">
            Zotero ↗
          </a>
          <a
            href="https://www.mendeley.com/reference-management/mendeley-cite"
            target="_blank"
            rel="noopener noreferrer"
          >
            Mendeley ↗
          </a>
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

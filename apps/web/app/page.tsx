import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ExternalLink,
  FileCheck2,
  HelpCircle,
  Layers,
  Users
} from "lucide-react";
import { CampusHero } from "@/components/campus-hero";
import { DatabaseRail } from "@/components/database-rail";
import { LibraryTools } from "@/components/library-tools";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Inicio",
  description: "Biblioteca Pablo Antonio Cuadra de la Universidad Americana.",
  alternates: { canonical: "/" }
};

const readerCompass = [
  {
    tag: "Normativa vigente",
    title: "Modelo y reglamento",
    description:
      "Lineamientos de préstamo, renovación, salas de estudio y convivencia en biblioteca.",
    href: "/modelo-y-reglamento",
    icon: FileCheck2
  },
  {
    tag: "Transparencia académica",
    title: "Boletines y estadísticas",
    description:
      "Indicadores de consulta, reportes semestrales y boletines de nuevas adquisiciones.",
    href: "/boletines-y-estadisticas",
    icon: Layers
  },
  {
    tag: "Ayuda rápida",
    title: "Preguntas frecuentes",
    description: "Respuestas paso a paso sobre acceso remoto con CIF, solvencias y reservas.",
    href: "/preguntas-frecuentes",
    icon: HelpCircle
  }
] as const;

const officialNews = [
  {
    tag: "Formación docente",
    source: "Actualidad UAM",
    title:
      "Docentes y personal de UAM reciben capacitación sobre la Base de Datos Digitalia Hispánica",
    href: "https://uam.edu.ni/docentes-y-personal-de-uam-reciben-capacitacion-sobre-la-base-de-datos-digitalia-hispanica/"
  },
  {
    tag: "Cultura y letras",
    source: "Vida estudiantil",
    title:
      "Club de Lectura UAM participa en presentación del concurso de Poemas y Ensayos promovido por MINJUVE",
    href: "https://uam.edu.ni/club-de-lectura-uam-participa-en-presentacion-del-concurso-de-poemas-y-ensayos-promovido-por-el-minjuve/"
  },
  {
    tag: "Investigación académica",
    source: "Innovación educativa",
    title: "UAM desarrolla taller virtual sobre el uso eficiente de bases de datos para docentes",
    href: "https://uam.edu.ni/uam-desarrolla-taller-virtual-sobre-el-uso-eficiente-de-bases-de-datos-para-docentes/"
  }
] as const;

export default function HomePage() {
  return (
    <div className="home-v4 home-uam-creative">
      <CampusHero />

      {/* 1. Portales de acceso con ilustraciones vectoriales y personalidad propia */}
      <section className="uam-stage-dock" aria-labelledby="primary-resources-title">
        <div className="site-container">
          <h2 id="primary-resources-title" className="sr-only">
            Recursos principales
          </h2>
          <nav className="uam-stage-dock__grid" aria-label="Recursos principales">
            {/* Portal 1: Bases de datos por suscripción */}
            <Link href="/recursos" className="uam-portal-card uam-portal-card--databases">
              <div className="uam-portal-card__scene" aria-hidden="true">
                <svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="132" cy="54" r="42" fill="#007E8C" fillOpacity="0.45" />
                  <rect
                    x="74"
                    y="24"
                    width="56"
                    height="72"
                    rx="7"
                    transform="rotate(-8 74 24)"
                    fill="#67E2EE"
                  />
                  <rect
                    x="94"
                    y="20"
                    width="58"
                    height="76"
                    rx="7"
                    transform="rotate(4 94 20)"
                    fill="#FFFFFF"
                  />
                  <rect
                    x="105"
                    y="34"
                    width="34"
                    height="5"
                    rx="2.5"
                    transform="rotate(4 105 34)"
                    fill="#005B66"
                  />
                  <rect
                    x="104"
                    y="45"
                    width="24"
                    height="5"
                    rx="2.5"
                    transform="rotate(4 104 45)"
                    fill="#009BA8"
                  />
                  <circle cx="132" cy="74" r="11" fill="#004E57" />
                  <path
                    d="M128 74L131 77L137 71"
                    stroke="#7EE8F2"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="uam-portal-card__content">
                <span className="uam-portal-card__kicker">Colecciones científicas</span>
                <strong>Bases de datos por suscripción</strong>
                <small>vLex, EBSCO, eLibro, Digitalia y más</small>
              </div>
              <span className="uam-portal-card__orb" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </Link>

            {/* Portal 2: Material bibliográfico */}
            <Link href="/catalogo" className="uam-portal-card uam-portal-card--catalog">
              <div className="uam-portal-card__scene" aria-hidden="true">
                <svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="136" cy="56" r="40" fill="#D5F2F6" />
                  <rect x="78" y="34" width="22" height="68" rx="4" fill="#006773" />
                  <rect x="103" y="26" width="24" height="76" rx="4" fill="#009BA8" />
                  <rect
                    x="130"
                    y="30"
                    width="22"
                    height="72"
                    rx="4"
                    transform="rotate(8 130 30)"
                    fill="#00444C"
                  />
                  <path d="M111 26V52L115 48L119 52V26H111Z" fill="#7EE8F2" />
                  <rect x="83" y="46" width="12" height="3" rx="1.5" fill="#9CEBF2" />
                  <rect x="83" y="53" width="12" height="3" rx="1.5" fill="#9CEBF2" />
                </svg>
              </div>
              <div className="uam-portal-card__content">
                <span className="uam-portal-card__kicker">Acervo en sala</span>
                <strong>Material bibliográfico</strong>
                <small>Consultá libros, obras y disponibilidad</small>
              </div>
              <span className="uam-portal-card__orb" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </Link>

            {/* Portal 3: Inducciones y talleres */}
            <Link
              href="/servicios/formacion-de-usuarios"
              className="uam-portal-card uam-portal-card--workshops"
            >
              <div className="uam-portal-card__scene" aria-hidden="true">
                <svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="136" cy="56" r="40" fill="#D5F2F6" />
                  <rect x="78" y="28" width="74" height="52" rx="8" fill="#004E57" />
                  <rect x="88" y="38" width="32" height="5" rx="2.5" fill="#7EE8F2" />
                  <rect x="88" y="48" width="48" height="5" rx="2.5" fill="#FFFFFF" />
                  <rect x="88" y="58" width="38" height="5" rx="2.5" fill="#B2EEF4" />
                  <circle cx="138" cy="74" r="15" fill="#009BA8" stroke="#FFFFFF" strokeWidth="3" />
                  <path d="M134 70L143 74L134 78V70Z" fill="#FFFFFF" />
                </svg>
              </div>
              <div className="uam-portal-card__content">
                <span className="uam-portal-card__kicker">Formación académica</span>
                <strong>Inducciones y talleres</strong>
                <small>Capacitaciones para investigación y citas</small>
              </div>
              <span className="uam-portal-card__orb" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </Link>

            {/* Portal 4: Búsqueda integrada */}
            <Link href="/buscar" className="uam-portal-card uam-portal-card--ai">
              <div className="uam-portal-card__scene" aria-hidden="true">
                <svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="134" cy="56" r="40" fill="#CCF0F5" />
                  <circle cx="120" cy="54" r="24" fill="#FFFFFF" stroke="#006773" strokeWidth="5" />
                  <line
                    x1="138"
                    y1="72"
                    x2="156"
                    y2="90"
                    stroke="#004E57"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M120 40L123.5 49.5L133 53L123.5 56.5L120 66L116.5 56.5L107 53L116.5 49.5L120 40Z"
                    fill="#009BA8"
                  />
                  <circle cx="92" cy="30" r="4" fill="#009BA8" />
                  <circle cx="152" cy="34" r="3" fill="#006773" />
                </svg>
              </div>
              <div className="uam-portal-card__content">
                <span className="uam-portal-card__kicker">Descubrimiento integrado</span>
                <strong>Buscar en el portal</strong>
                <small>Explorá servicios y contenido público en un solo lugar</small>
              </div>
              <span className="uam-portal-card__orb" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </Link>
          </nav>
        </div>
      </section>

      {/* 2. Colecciones Digitales UAM (Diseño limpio, visual y sin ruido) */}
      <section className="uam-ecosystem-spread" aria-labelledby="ecosystem-title">
        <div className="site-container">
          <Reveal>
            <header className="uam-collections-head">
              <p className="uam-collections-head__kicker">Colecciones abiertas UAM</p>
              <h2 id="ecosystem-title">Producción intelectual y repositorios</h2>
            </header>
          </Reveal>

          <div className="uam-collections-layout">
            {/* Pieza principal dividida: texto limpio a la izquierda, fotografía despejada a la derecha */}
            <Link href="/tesis" className="uam-acervo-feature">
              <div className="uam-acervo-feature__copy">
                <span className="uam-acervo-feature__label">Repositorio institucional</span>
                <h3>Acervo UAM</h3>
                <p>
                  Metadatos públicos de tesis y trabajos académicos, con acceso a su fuente
                  institucional cuando esté disponible.
                </p>
                <span className="uam-acervo-feature__cta">
                  <span>Consultar repositorio</span>
                  <ArrowRight aria-hidden="true" />
                </span>
              </div>

              <div className="uam-acervo-feature__visual">
                <Image
                  src="/images/uam-library/estanterias.jpg"
                  alt="Estudiante consultando el acervo bibliográfico de la Biblioteca UAM"
                  width={1600}
                  height={1067}
                  sizes="(max-width: 960px) 100vw, 55vw"
                  className="uam-acervo-feature__img"
                />
              </div>
            </Link>

            {/* Tres tarjetas editoriales limpias con arte vectorial en la paleta del hero */}
            <div className="uam-collections-trio">
              <Link href="/revistas" className="uam-collection-card">
                <div className="uam-collection-card__art" aria-hidden="true">
                  <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="48" y="26" width="84" height="102" rx="6" fill="#BFEAF0" />
                    <rect x="74" y="18" width="88" height="106" rx="6" fill="#009BA8" />
                    <rect x="104" y="12" width="94" height="112" rx="6" fill="#004E57" />
                    <rect x="118" y="28" width="42" height="5" rx="2.5" fill="#7EE8F2" />
                    <rect x="118" y="42" width="64" height="8" rx="4" fill="#FFFFFF" />
                    <rect x="118" y="56" width="52" height="8" rx="4" fill="#FFFFFF" />
                    <circle cx="172" cy="96" r="14" fill="#009BA8" />
                  </svg>
                </div>
                <div className="uam-collection-card__body">
                  <div className="uam-collection-card__title-row">
                    <h3>Portal de Revistas</h3>
                    <ArrowUpRight aria-hidden="true" />
                  </div>
                  <p>Publicaciones científicas y arbitradas de nuestras facultades.</p>
                </div>
              </Link>

              <Link href="/bibliodrive" className="uam-collection-card">
                <div className="uam-collection-card__art" aria-hidden="true">
                  <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M52 40C52 34.4772 56.4772 30 62 30H108L122 44H218C223.523 44 228 48.4772 228 54V112C228 117.523 223.523 122 218 122H62C56.4772 122 52 117.523 52 112V40Z"
                      fill="#BFEAF0"
                    />
                    <rect
                      x="70"
                      y="22"
                      width="140"
                      height="86"
                      rx="6"
                      fill="#FFFFFF"
                      stroke="#009BA8"
                      strokeWidth="3"
                    />
                    <rect x="88" y="38" width="58" height="7" rx="3.5" fill="#004E57" />
                    <rect x="88" y="52" width="96" height="6" rx="3" fill="#89D9E2" />
                    <path
                      d="M52 62C52 56.4772 56.4772 52 62 52H218C223.523 52 228 56.4772 228 62V112C228 117.523 223.523 122 218 122H62C56.4772 122 52 117.523 52 112V62Z"
                      fill="#007684"
                    />
                    <rect x="74" y="72" width="46" height="6" rx="3" fill="#8EE8F2" />
                  </svg>
                </div>
                <div className="uam-collection-card__body">
                  <div className="uam-collection-card__title-row">
                    <h3>BiblioDrive UAM</h3>
                    <ArrowUpRight aria-hidden="true" />
                  </div>
                  <p>Guías temáticas, emprendimiento y bibliografía por carrera.</p>
                </div>
              </Link>

              <Link href="/busqueda" className="uam-collection-card">
                <div className="uam-collection-card__art" aria-hidden="true">
                  <svg viewBox="0 0 280 140" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="140" cy="70" r="48" fill="#D2F1F5" />
                    <circle cx="140" cy="70" r="38" stroke="#007684" strokeWidth="3.5" />
                    <ellipse cx="140" cy="70" rx="18" ry="38" stroke="#009BA8" strokeWidth="3" />
                    <line x1="102" y1="70" x2="178" y2="70" stroke="#009BA8" strokeWidth="3" />
                    <line x1="108" y1="52" x2="172" y2="52" stroke="#009BA8" strokeWidth="2.5" />
                    <line x1="108" y1="88" x2="172" y2="88" stroke="#009BA8" strokeWidth="2.5" />
                    <circle cx="170" cy="44" r="9" fill="#004E57" />
                    <circle cx="170" cy="44" r="4" fill="#7EE8F2" />
                  </svg>
                </div>
                <div className="uam-collection-card__body">
                  <div className="uam-collection-card__title-row">
                    <h3>Acceso Abierto</h3>
                    <ArrowUpRight aria-hidden="true" />
                  </div>
                  <p>Directorio global de repositorios científicos y boletines.</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Bóveda Digital de Bases de Datos por Suscripción */}
      <section className="uam-vault-section" aria-labelledby="databases-title">
        <div className="site-container">
          <div className="uam-vault-header">
            <div className="uam-vault-header__copy">
              <p className="uam-vault-header__kicker">Biblioteca digital 24/7 · Acceso con CIF</p>
              <h2 id="databases-title">Bases de datos por suscripción</h2>
              <p>
                Colecciones internacionales de libros electrónicos, jurisprudencia, salud e
                investigación científica disponibles dentro y fuera del campus.
              </p>
            </div>
            <Link className="uam-vault-cta" href="/recursos">
              <span>Explorá todos los recursos</span>
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>

          <DatabaseRail />
        </div>
      </section>

      {/* 4. Pabellón de Servicios y Experiencia Presencial/Virtual */}
      <section
        className="home-v3-section home-v3-tools home-v4-tools uam-pavilion-section"
        aria-labelledby="services-title"
      >
        <div className="site-container">
          <Reveal>
            <div className="uam-creative-header">
              <div className="uam-creative-header__intro">
                <span className="uam-creative-pill">
                  <Users aria-hidden="true" />
                  Atención personalizada y espacios
                </span>
                <h2 id="services-title">
                  Servicios pensados para tu <em>vida universitaria</em>
                </h2>
              </div>
              <Link className="uam-outline-cta" href="/servicios">
                <span>Ver todos los servicios</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <LibraryTools />

          <div className="uam-compass-grid" aria-label="Guías rápidas de biblioteca">
            {readerCompass.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="uam-compass-card">
                  <span className="uam-compass-card__icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <div className="uam-compass-card__body">
                    <small>{item.tag}</small>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                  </div>
                  <span className="uam-compass-card__arrow" aria-hidden="true">
                    <ArrowRight />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Pulso Académico y Agenda Cultural */}
      <section
        className="home-v3-section home-v3-current home-v4-current uam-culture-section"
        aria-labelledby="current-title"
      >
        <div className="site-container">
          <div className="uam-creative-header">
            <div className="uam-creative-header__intro">
              <span className="uam-creative-pill">
                <CalendarDays aria-hidden="true" />
                Agenda cultural y divulgación
              </span>
              <h2 id="current-title">
                Noticias y <em>eventos UAM</em>
              </h2>
            </div>
            <Link className="uam-outline-cta" href="/noticias">
              <span>Ver todas las noticias</span>
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>

          <div className="home-v3-current__layout uam-culture-layout">
            <Link className="calendar-link-v3" href="/eventos">
              <div className="calendar-link-v3__top">
                <CalendarDays aria-hidden="true" />
                <span aria-hidden="true">Agenda UAM</span>
              </div>
              <div className="calendar-link-v3__grid" aria-hidden="true">
                {Array.from({ length: 20 }, (_, index) => (
                  <span key={index} className={index === 8 || index === 13 ? "is-active" : ""} />
                ))}
              </div>
              <strong>Calendario de eventos</strong>
              <ArrowRight aria-hidden="true" />
            </Link>

            <div className="official-news-v3 uam-news-showcase">
              <div className="official-news-v3__top">
                <span>Desde la comunidad UAM</span>
                <Link href="/noticias">Archivo completo →</Link>
              </div>
              {officialNews.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.title} — leer en uam.edu.ni (se abre en una nueva pestaña)`}
                >
                  <div className="uam-news-showcase__badge">
                    <span>{item.tag}</span>
                    <small>{item.source}</small>
                  </div>
                  <strong className="uam-news-showcase__title">{item.title}</strong>
                  <span className="uam-news-showcase__action" aria-hidden="true">
                    <span>Leer en UAM</span>
                    <ExternalLink />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Cierre Editorial: Club de Lectura UAM */}
      <section
        className="home-v3-section home-v3-club home-v4-club uam-reading-banner"
        aria-labelledby="reading-club-title"
      >
        <div className="site-container">
          <div className="uam-reading-stage">
            <figure className="uam-reading-stage__media">
              <Image
                src="/images/uam-library/club-de-lectura.jpg"
                alt="Integrantes del Club de Lectura UAM reunidos en la biblioteca"
                width={2048}
                height={1365}
                sizes="(max-width: 850px) 100vw, 55vw"
              />
              <figcaption className="uam-reading-stage__caption">
                Comunidad estudiantil · Biblioteca Pablo Antonio Cuadra
              </figcaption>
            </figure>

            <div className="home-v3-club__copy uam-reading-stage__copy">
              <span className="home-v3-club__mark" aria-hidden="true">
                “
              </span>
              <p className="ui-eyebrow">Lectura, escritura y poesía</p>
              <h2 id="reading-club-title">Club de Lectura UAM</h2>
              <p>
                Un espacio abierto para descubrir nuevas voces literarias, participar en tertulias y
                certámenes poéticos, y compartir lecturas que enriquecen tu formación humana.
              </p>
              <ul className="uam-reading-stage__tags" aria-label="Actividades del club">
                <li>Círculos de lectura</li>
                <li>Poesía y ensayo</li>
                <li>Encuentros literarios</li>
              </ul>
              <a
                href="https://chat.whatsapp.com/GGBmOQa4L1wG5o3YRGDf65"
                target="_blank"
                rel="noopener noreferrer"
              >
                Sumate al club en WhatsApp <ExternalLink aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

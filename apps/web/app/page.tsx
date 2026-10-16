import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  BookOpen,
  CalendarDays,
  Database,
  ExternalLink,
  Presentation
} from "lucide-react";
import { DatabaseRail } from "@/components/database-rail";
import { LibraryTools } from "@/components/library-tools";
import { Reveal } from "@/components/reveal";
import { SearchHub } from "@/components/search-hub";

export const metadata: Metadata = {
  title: "Inicio",
  description: "Biblioteca Pablo Antonio Cuadra de la Universidad Americana.",
  alternates: { canonical: "/" }
};

const primaryResources = [
  {
    label: "Bases de datos por suscripción",
    action: "Explorá las colecciones",
    href: "/recursos",
    icon: Database
  },
  {
    label: "Material bibliográfico",
    action: "Consultá el catálogo",
    href: "/catalogo",
    icon: BookOpen
  },
  {
    label: "Inducciones y talleres",
    action: "Conocé la programación",
    href: "/servicios/formacion-de-usuarios",
    icon: Presentation
  },
  {
    label: "Catálogo de IA",
    action: "Probá una búsqueda",
    href: "/buscar",
    icon: Bot
  }
] as const;

const officialNews = [
  {
    title:
      "Docentes y personal de UAM reciben capacitación sobre la Base de Datos Digitalia Hispánica",
    href: "https://uam.edu.ni/docentes-y-personal-de-uam-reciben-capacitacion-sobre-la-base-de-datos-digitalia-hispanica/"
  },
  {
    title:
      "Club de Lectura UAM participa en presentación del concurso de Poemas y Ensayos promovido por MINJUVE",
    href: "https://uam.edu.ni/club-de-lectura-uam-participa-en-presentacion-del-concurso-de-poemas-y-ensayos-promovido-por-el-minjuve/"
  },
  {
    title: "UAM desarrolla taller virtual sobre el uso eficiente de bases de datos para docentes",
    href: "https://uam.edu.ni/uam-desarrolla-taller-virtual-sobre-el-uso-eficiente-de-bases-de-datos-para-docentes/"
  }
] as const;

export default function HomePage() {
  return (
    <div className="home-v4">
      <section className="home-v3-hero home-v4-hero" aria-labelledby="home-title">
        <div className="site-container">
          <div className="home-v3-hero__composition">
            <div className="home-v3-hero__title">
              <p className="ui-eyebrow">Universidad Americana</p>
              <h1 id="home-title">
                <span>Biblioteca</span>{" "}
                <span className="home-v4-hero__name">Pablo Antonio Cuadra</span>
              </h1>
              <span className="home-v3-hero__line" aria-hidden="true" />
            </div>

            <div className="home-v4-hero__visual">
              <figure className="home-v3-hero__image">
                <Image
                  src="/images/uam-library/estanterias.jpg"
                  alt="Estudiante consultando un libro entre las estanterías de la Biblioteca UAM"
                  width={8207}
                  height={5471}
                  priority
                  sizes="(max-width: 920px) 100vw, 64vw"
                />
              </figure>
              <figure className="home-v4-hero__community">
                <Image
                  src="/images/uam-library/estudiantes-biblioteca.jpg"
                  alt="Estudiantes compartiendo alrededor de una mesa en la Biblioteca UAM"
                  width={1248}
                  height={624}
                  priority
                  sizes="(max-width: 620px) 44vw, 18rem"
                />
                <figcaption>Comunidad UAM</figcaption>
              </figure>
            </div>
          </div>
          <SearchHub />
        </div>
      </section>

      <section
        className="home-v3-launchpad home-v4-launchpad"
        aria-labelledby="primary-resources-title"
      >
        <div className="site-container">
          <h2 id="primary-resources-title" className="sr-only">
            Recursos principales
          </h2>
          <nav className="home-v3-primary" aria-label="Recursos principales">
            {primaryResources.map((resource) => {
              const Icon = resource.icon;
              return (
                <Link key={resource.href} href={resource.href}>
                  <Icon aria-hidden="true" />
                  <span className="home-v4-primary__copy">
                    <strong>{resource.label}</strong>
                    <small>{resource.action}</small>
                  </span>
                  <span className="home-v3-primary__arrow" aria-hidden="true">
                    <ArrowRight />
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      <section
        className="home-v3-section home-v3-tools home-v4-tools"
        aria-labelledby="services-title"
      >
        <div className="site-container">
          <Reveal>
            <header className="home-v3-heading home-v4-heading">
              <span className="home-v4-heading__mark" aria-hidden="true" />
              <div>
                <p className="ui-eyebrow">Estamos para ayudarte</p>
                <h2 id="services-title">Servicios de biblioteca</h2>
              </div>
            </header>
          </Reveal>
          <LibraryTools />
        </div>
      </section>

      <section
        className="home-v3-section home-v3-databases home-v4-databases"
        aria-labelledby="databases-title"
      >
        <div className="site-container">
          <header className="home-v3-heading home-v3-heading--light home-v4-heading home-v4-heading--light">
            <span className="home-v4-heading__mark" aria-hidden="true" />
            <div>
              <p className="ui-eyebrow">Recursos de información</p>
              <h2 id="databases-title">Bases de datos por suscripción</h2>
              <Link href="/recursos">
                Explorá todos los recursos <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </header>
          <DatabaseRail />
        </div>
      </section>

      <section
        className="home-v3-section home-v3-current home-v4-current"
        aria-labelledby="current-title"
      >
        <div className="site-container">
          <header className="home-v3-heading home-v4-heading">
            <span className="home-v4-heading__mark" aria-hidden="true" />
            <div>
              <p className="ui-eyebrow">Actualidad UAM</p>
              <h2 id="current-title">Noticias y eventos</h2>
            </div>
          </header>

          <div className="home-v3-current__layout">
            <Link className="calendar-link-v3" href="/eventos">
              <div className="calendar-link-v3__top">
                <CalendarDays aria-hidden="true" />
                <span aria-hidden="true">Eventos</span>
              </div>
              <div className="calendar-link-v3__grid" aria-hidden="true">
                {Array.from({ length: 20 }, (_, index) => (
                  <span key={index} className={index === 8 || index === 13 ? "is-active" : ""} />
                ))}
              </div>
              <strong>Calendario de eventos</strong>
              <ArrowRight aria-hidden="true" />
            </Link>

            <div className="official-news-v3">
              <div className="official-news-v3__top">
                <span>Desde la comunidad</span>
                <Link href="/noticias">Ver todas</Link>
              </div>
              {officialNews.map((item) => (
                <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer">
                  <span className="official-news-v4__line" aria-hidden="true" />
                  <strong>{item.title}</strong>
                  <ExternalLink aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        className="home-v3-section home-v3-club home-v4-club"
        aria-labelledby="reading-club-title"
      >
        <div className="site-container home-v3-club__layout">
          <figure>
            <Image
              src="/images/uam-library/club-de-lectura.jpg"
              alt="Integrantes del Club de Lectura UAM reunidos en la biblioteca"
              width={2048}
              height={1365}
              sizes="(max-width: 850px) 100vw, 58vw"
            />
          </figure>
          <div className="home-v3-club__copy">
            <p className="ui-eyebrow">Lectura, escritura y poesía</p>
            <h2 id="reading-club-title">Club de Lectura UAM</h2>
            <p>
              Cultivá el hábito de la lectura y conocé técnicas que pueden acompañarte en tu día a
              día.
            </p>
            <a
              href="https://chat.whatsapp.com/GGBmOQa4L1wG5o3YRGDf65"
              target="_blank"
              rel="noopener noreferrer"
            >
              Sumate al club <ExternalLink aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

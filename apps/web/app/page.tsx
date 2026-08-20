import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bot, BookOpen, CalendarDays, Database, Presentation } from "lucide-react";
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
  { label: "Bases de datos por suscripción", href: "/recursos", icon: Database },
  { label: "Material bibliográfico", href: "/catalogo", icon: BookOpen },
  {
    label: "Inducciones y talleres",
    href: "/servicios/formacion-de-usuarios",
    icon: Presentation
  },
  { label: "Catálogo de IA", href: "/buscar", icon: Bot }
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
    <>
      <section className="home-v3-hero">
        <div className="site-container">
          <div className="home-v3-hero__composition">
            <div className="home-v3-hero__title">
              <p className="ui-eyebrow">Universidad Americana</p>
              <h1>Biblioteca Pablo Antonio Cuadra</h1>
              <span className="home-v3-hero__line" aria-hidden="true" />
            </div>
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
          </div>
          <SearchHub />
        </div>
      </section>

      <section className="home-v3-launchpad" aria-labelledby="primary-resources-title">
        <div className="site-container">
          <h2 id="primary-resources-title" className="sr-only">
            Recursos principales
          </h2>
          <nav className="home-v3-primary" aria-label="Recursos principales">
            {primaryResources.map((resource, index) => {
              const Icon = resource.icon;
              return (
                <Link key={resource.href} href={resource.href}>
                  <span className="home-v3-primary__index">0{index + 1}</span>
                  <Icon aria-hidden="true" />
                  <strong>{resource.label}</strong>
                  <span className="home-v3-primary__arrow" aria-hidden="true">
                    <ArrowRight />
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      <section className="home-v3-section home-v3-tools">
        <div className="site-container">
          <Reveal>
            <header className="home-v3-heading">
              <span className="home-v3-heading__number" aria-hidden="true">
                01
              </span>
              <div>
                <p className="ui-eyebrow">Servicios</p>
                <h2>Servicios de biblioteca</h2>
              </div>
            </header>
          </Reveal>
          <LibraryTools />
        </div>
      </section>

      <section className="home-v3-section home-v3-databases">
        <div className="site-container">
          <header className="home-v3-heading home-v3-heading--light">
            <span className="home-v3-heading__number" aria-hidden="true">
              02
            </span>
            <div>
              <p className="ui-eyebrow">Recursos de información</p>
              <h2>Bases de datos por suscripción</h2>
              <Link href="/recursos">
                Ver todos los recursos <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </header>
          <DatabaseRail />
        </div>
      </section>

      <section className="home-v3-section home-v3-current">
        <div className="site-container">
          <header className="home-v3-heading">
            <span className="home-v3-heading__number" aria-hidden="true">
              03
            </span>
            <div>
              <p className="ui-eyebrow">Actualidad</p>
              <h2>Noticias y eventos</h2>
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
                <span>Noticias</span>
                <Link href="/noticias">Ver todas</Link>
              </div>
              {officialNews.map((item, index) => (
                <a key={item.href} href={item.href}>
                  <span>0{index + 1}</span>
                  <strong>{item.title}</strong>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="home-v3-section home-v3-club">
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
            <span className="home-v3-club__mark" aria-hidden="true">
              “
            </span>
            <p className="ui-eyebrow">Club de Lectura UAM</p>
            <h2>Únete al Club de Lectura</h2>
            <p>Cultiva el hábito de lectura y conoce técnicas que te ayudarán en tu día a día.</p>
            <a href="https://chat.whatsapp.com/GGBmOQa4L1wG5o3YRGDf65">
              Forma parte del club <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { discoverySectionLinks, subscriptionDatabases } from "@/lib/official-content";
import { ResourceNavigator } from "./resource-navigator";
import styles from "./recursos.module.css";

export interface ResourceEntry {
  id: string;
  prompt: string;
  title: string;
  description: string;
  detail: string;
  href: string;
  action: string;
  external: boolean;
  protected?: boolean;
  kind: "book" | "thesis" | "journal" | "database";
}

interface AdditionalResource {
  title: string;
  description: string;
  meta: string;
  href: string;
}

interface ResourcesExperienceProps {
  primaryResources: readonly ResourceEntry[];
  additionalResources: readonly AdditionalResource[];
}

export function ResourcesExperience({
  primaryResources,
  additionalResources
}: ResourcesExperienceProps) {
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="resources-title">
        <div className={`site-container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <nav className={styles.breadcrumb} aria-label="Migas de pan">
              <Link href="/">Inicio</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Recursos</span>
            </nav>

            <p className={styles.eyebrow}>Punto de partida</p>
            <h1 id="resources-title">
              Toda investigación <span>empieza con una buena fuente.</span>
            </h1>
            <p className={styles.heroLead}>
              Catálogo, tesis, revistas y bases académicas reunidos para que llegués más rápido a lo
              que necesitás.
            </p>
            <a className={styles.heroAction} href="#mesa-de-investigacion">
              Elegí por dónde empezar <span aria-hidden="true">↓</span>
            </a>
          </div>

          <figure className={styles.heroVisual}>
            <div className={styles.heroImage}>
              <Image
                src="/images/uam-library/estanterias-4.jpg"
                alt="Colección bibliográfica de la Biblioteca UAM"
                width={5472}
                height={3648}
                priority
                sizes="(max-width: 760px) 100vw, 50vw"
              />
            </div>
            <div className={styles.catalogueMark} aria-hidden="true">
              <span>R</span>
              <i />
              <small>Fuentes verificadas</small>
            </div>
            <figcaption>Colección Biblioteca Pablo Antonio Cuadra</figcaption>
          </figure>
        </div>

        <div className={`site-container ${styles.localNav}`}>
          <span>Explorar</span>
          <nav aria-label="Secciones de descubrimiento">
            {discoverySectionLinks.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section
        id="mesa-de-investigacion"
        className={styles.discoveryDesk}
        aria-labelledby="desk-title"
      >
        <div className="site-container">
          <Reveal>
            <header className={styles.sectionHeader}>
              <div>
                <p className={styles.eyebrow}>Mesa de investigación</p>
                <h2 id="desk-title">¿Qué querés encontrar?</h2>
              </div>
              <p>Elegí una necesidad. Te llevamos a la fuente adecuada.</p>
            </header>
          </Reveal>

          <ResourceNavigator resources={primaryResources} />
        </div>
      </section>

      <section className={styles.databases} aria-labelledby="databases-title">
        <div className="site-container">
          <Reveal>
            <header className={styles.databaseHeader}>
              <div>
                <p className={styles.eyebrow}>Colecciones suscritas</p>
                <h2 id="databases-title">Una puerta para cada disciplina.</h2>
              </div>
              <Link href="/material-bibliografico">Ver información de acceso →</Link>
            </header>
          </Reveal>

          <div className={styles.databaseGrid}>
            {subscriptionDatabases.map((database, index) => (
              <Reveal key={database.name} delay={Math.min(index * 0.03, 0.15)}>
                <a
                  className={styles.databaseItem}
                  href={`/api/access/resources/${database.id}`}
                  aria-label={`${database.name}: autenticar y abrir el sitio oficial`}
                >
                  <span className={styles.databaseIndex} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.databaseLogo} data-treatment={database.logoTreatment}>
                    <Image
                      src={database.logo}
                      alt=""
                      width={database.logoWidth}
                      height={database.logoHeight}
                      sizes="(max-width: 600px) 42vw, 14vw"
                    />
                  </span>
                  <span className={styles.databaseMeta}>
                    <small>{database.area}</small>
                    <ExternalLink aria-hidden="true" />
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {additionalResources.length ? (
        <section className={styles.additional} aria-labelledby="additional-title">
          <div className="site-container">
            <Reveal>
              <header className={styles.additionalHeader}>
                <p className={styles.eyebrow}>Más recursos</p>
                <h2 id="additional-title">Publicado por la Biblioteca.</h2>
              </header>
            </Reveal>
            <ul className={styles.additionalList}>
              {additionalResources.map((resource) => (
                <li key={resource.href}>
                  <Link href={resource.href}>
                    <span>{resource.meta}</span>
                    <strong>{resource.title}</strong>
                    <small>{resource.description}</small>
                    <i aria-hidden="true">→</i>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className={styles.access} aria-labelledby="access-title">
        <div className={`site-container ${styles.accessGrid}`}>
          <Reveal>
            <div className={styles.accessTitle}>
              <span aria-hidden="true">UAM</span>
              <div>
                <p className={styles.eyebrow}>Comunidad universitaria</p>
                <h2 id="access-title">¿La colección solicita acceso?</h2>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className={styles.accessAction}>
              <p>
                Usá el canal institucional indicado por la Biblioteca para consultar recursos por
                suscripción dentro o fuera del campus.
              </p>
              <a href="/api/auth/login?returnTo=/recursos">
                Acceso institucional <span aria-hidden="true">→</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

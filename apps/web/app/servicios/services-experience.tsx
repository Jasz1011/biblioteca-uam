import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { serviceSectionLinks, suggestionsFormUrl } from "@/lib/official-content";
import { ServiceExplorer, type ServiceEntry } from "./service-explorer";
import styles from "./servicios.module.css";

export function ServicesExperience({ services }: { services: readonly ServiceEntry[] }) {
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="services-title">
        <div className="site-container">
          <nav className={styles.breadcrumb} aria-label="Migas de pan">
            <Link href="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Servicios</span>
          </nav>

          <div className={styles.heroHeading}>
            <div>
              <p className={styles.eyebrow}>Acompañamiento</p>
              <h1 id="services-title">Servicios para avanzar.</h1>
            </div>
            <div className={styles.heroIntro}>
              <p>
                Encontrá información, espacios y orientación para continuar tu trabajo académico.
              </p>
              <a href="#directorio">Elegí lo que necesitás</a>
            </div>
          </div>

          <figure className={styles.heroVisual}>
            <Image
              src="/images/uam-library/club-de-lectura.jpg"
              alt="Estudiantes de la UAM compartiendo libros y trabajo académico en la Biblioteca"
              width={2048}
              height={1365}
              priority
              sizes="(max-width: 760px) 100vw, 78rem"
            />
            <figcaption>La Biblioteca acompaña a la comunidad UAM</figcaption>
            <div className={styles.orientationMark} aria-hidden="true">
              <span>Encontrar</span>
              <span>Estudiar</span>
              <span>Resolver</span>
            </div>
          </figure>

          <div className={styles.localNav}>
            <span>Servicios de Biblioteca</span>
            <nav aria-label="Secciones de servicios">
              {serviceSectionLinks.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </section>

      <section id="directorio" className={styles.directory} aria-labelledby="directory-title">
        <div className="site-container">
          <Reveal>
            <header className={styles.directoryHeader}>
              <div>
                <p className={styles.eyebrow}>Directorio</p>
                <h2 id="directory-title">Empezá por lo que querés hacer.</h2>
              </div>
              <p>Filtrá por necesidad o recorré todos los servicios disponibles.</p>
            </header>
          </Reveal>

          <ServiceExplorer services={services} />
        </div>
      </section>

      <section className={styles.suggestions} aria-labelledby="suggestions-title">
        <div className={`site-container ${styles.suggestionsGrid}`}>
          <Reveal>
            <div className={styles.suggestionStatement}>
              <span aria-hidden="true">“</span>
              <h2 id="suggestions-title">¿Hace falta una obra en la colección?</h2>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className={styles.suggestionAction}>
              <p>
                Proponé libros, recursos digitales u otros materiales para que la Biblioteca evalúe
                su incorporación.
              </p>
              <div>
                <a href={suggestionsFormUrl} target="_blank" rel="noopener noreferrer">
                  Sugerí una obra <span aria-hidden="true">↗</span>
                  <span className="sr-only">(se abre en otra pestaña)</span>
                </a>
                <Link href="/contacto">Hablá con Biblioteca</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

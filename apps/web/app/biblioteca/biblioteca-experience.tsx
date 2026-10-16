import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { librarySectionLinks, officialAboutUrl } from "@/lib/official-content";
import styles from "./biblioteca.module.css";

const paths = [
  {
    label: "Estudiar",
    title: "Colecciones y espacios",
    description:
      "Material bibliográfico, lectura y espacios para trabajar dentro de la Biblioteca.",
    href: "/servicios",
    action: "Ver servicios"
  },
  {
    label: "Investigar",
    title: "Información científica",
    description: "Catálogo, bases académicas, repositorio institucional y revistas UAM.",
    href: "/recursos",
    action: "Explorar recursos"
  },
  {
    label: "Aprender",
    title: "Formación y asesoría",
    description: "Orientación para buscar, evaluar, citar y organizar información académica.",
    href: "/capacitaciones-y-talleres",
    action: "Conocer la formación"
  }
] as const;

export function BibliotecaExperience() {
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="biblioteca-title">
        <div className={`site-container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <nav className={styles.breadcrumb} aria-label="Migas de pan">
              <Link href="/">Inicio</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Biblioteca</span>
            </nav>

            <p className={styles.eyebrow}>Universidad Americana</p>
            <h1 id="biblioteca-title">
              Biblioteca
              <span>Pablo Antonio Cuadra</span>
            </h1>
            <p className={styles.heroLead}>
              Información, espacios y acompañamiento para estudiar, investigar y construir
              conocimiento.
            </p>
            <div className={styles.heroActions}>
              <Link className={styles.primaryAction} href="/servicios">
                Conocé los servicios <span aria-hidden="true">↗</span>
              </Link>
              <Link className={styles.textAction} href="/contacto">
                Visitá la Biblioteca
              </Link>
            </div>
          </div>

          <figure className={styles.heroVisual}>
            <div className={styles.heroImage}>
              <Image
                src="/images/uam-library/estanterias-4.jpg"
                alt="Estudiante leyendo entre las estanterías de la Biblioteca UAM"
                width={7976}
                height={5317}
                priority
                sizes="(max-width: 900px) 100vw, 58vw"
              />
            </div>
            <figcaption>Biblioteca de la Universidad Americana</figcaption>
            <div className={styles.shelfMark} aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
          </figure>
        </div>

        <div className={`site-container ${styles.localNav}`}>
          <span>Conocé la Biblioteca</span>
          <nav aria-label="Secciones de la Biblioteca">
            {librarySectionLinks.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className={styles.purpose} aria-labelledby="purpose-title">
        <div className="site-container">
          <Reveal>
            <header className={styles.sectionIntro}>
              <p className={styles.eyebrow}>Nuestro propósito</p>
              <h2 id="purpose-title">
                La información cobra sentido cuando acompaña a las personas.
              </h2>
            </header>
          </Reveal>

          <div className={styles.purposeGrid}>
            <Reveal>
              <article className={styles.principle}>
                <span>Misión</span>
                <p>
                  Facilitar el acceso, la conservación y la difusión de información científica para
                  apoyar el aprendizaje, la docencia y la investigación de la comunidad UAM.
                </p>
              </article>
            </Reveal>

            <Reveal delay={0.08}>
              <figure className={styles.communityImage}>
                <Image
                  src="/images/uam-library/estudiantes-biblioteca.jpg"
                  alt="Estudiantes trabajando en equipo dentro de la Biblioteca UAM"
                  width={1248}
                  height={624}
                  sizes="(max-width: 760px) 100vw, 34vw"
                />
                <figcaption>Aprendizaje compartido</figcaption>
              </figure>
            </Reveal>

            <Reveal delay={0.15}>
              <article className={`${styles.principle} ${styles.principleVision}`}>
                <span>Visión</span>
                <p>
                  Brindar información de calidad, ambientes para el estudio individual y
                  colaborativo, y servicios tecnológicos que acompañen nuevos aprendizajes.
                </p>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <section className={styles.paths} aria-labelledby="paths-title">
        <div className="site-container">
          <Reveal>
            <header className={styles.pathsHeader}>
              <div>
                <p className={styles.eyebrow}>En la Biblioteca</p>
                <h2 id="paths-title">¿Qué necesitás hacer hoy?</h2>
              </div>
              <p>Elegí una ruta y encontrá el punto de entrada más directo.</p>
            </header>
          </Reveal>

          <nav className={styles.pathList} aria-label="Formas de usar la Biblioteca">
            {paths.map((path, index) => (
              <Reveal key={path.href} delay={index * 0.06}>
                <Link href={path.href} className={styles.pathItem}>
                  <span className={styles.pathLabel}>{path.label}</span>
                  <span className={styles.pathCopy}>
                    <strong>{path.title}</strong>
                    <small>{path.description}</small>
                  </span>
                  <span className={styles.pathAction}>
                    {path.action} <i aria-hidden="true">↗</i>
                  </span>
                </Link>
              </Reveal>
            ))}
          </nav>
        </div>
      </section>

      <section className={styles.model} aria-labelledby="model-title">
        <div className={`site-container ${styles.modelGrid}`}>
          <Reveal>
            <div className={styles.modelTitle}>
              <p className={styles.eyebrow}>Cómo trabajamos</p>
              <h2 id="model-title">Un espacio común, cuidado entre todos.</h2>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className={styles.modelCopy}>
              <p>
                Consultá el modelo de atención y las reglas que orientan el uso responsable de las
                colecciones, los espacios y los equipos.
              </p>
              <div className={styles.modelActions}>
                <Link href="/modelo-y-reglamento">Modelo y reglamento</Link>
                <a href={officialAboutUrl} target="_blank" rel="noopener noreferrer">
                  Misión y visión oficiales{" "}
                  <span className="sr-only">(se abre en otra pestaña)</span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

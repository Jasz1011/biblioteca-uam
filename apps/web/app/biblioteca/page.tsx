import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { librarySectionLinks, officialAboutUrl } from "@/lib/official-content";
import { libraryMission, libraryTeam, libraryVision } from "./biblioteca-content";
import { TeamDesk } from "./team-desk";
import styles from "./entre-estantes.module.css";

const chapters = [
  { id: "mision", label: "Misión" },
  { id: "vision", label: "Visión" },
  { id: "equipo", label: "Equipo de Biblioteca" }
] as const;

export const metadata: Metadata = {
  title: "Biblioteca Pablo Antonio Cuadra",
  description: "Conocé la misión, la visión y el equipo de la Biblioteca Pablo Antonio Cuadra.",
  alternates: { canonical: "/biblioteca" }
};

function SourceLink({ anchor, children }: { anchor: string; children: string }) {
  return (
    <a
      className={styles.source}
      href={`${officialAboutUrl}#${anchor}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children} <ArrowUpRight aria-hidden="true" />
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  );
}

export default function BibliotecaPage() {
  return (
    <div className={styles.page}>
      <header className="site-container">
        <nav className={styles.breadcrumb} aria-label="Migas de pan">
          <Link href="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Nosotros</span>
        </nav>

        <div className={styles.masthead}>
          <p>Sobre nosotros</p>
          <h1>
            Biblioteca <span>Pablo Antonio Cuadra</span>
          </h1>
        </div>

        <figure className={styles.entrance}>
          <div className={styles.entrancePhoto} data-entrance>
            <Image
              src="/images/uam-library/estanterias-4.jpg"
              alt="Una estudiante lee entre las estanterías de la Biblioteca UAM"
              width={7976}
              height={5317}
              preload
              sizes="(max-width: 1290px) calc(100vw - 2.5rem), 1248px"
            />
            <span className={styles.aperture} data-aperture="one" aria-hidden="true" />
            <span className={styles.aperture} data-aperture="two" aria-hidden="true" />
          </div>
          <figcaption>Biblioteca de la Universidad Americana</figcaption>
        </figure>

        <nav className={styles.chapterIndex} aria-label="En esta página">
          {chapters.map(({ id, label }) => (
            <a key={id} href={`#${id}`}>
              {label} <ArrowDown aria-hidden="true" />
            </a>
          ))}
        </nav>
      </header>

      <section
        className={`site-container ${styles.mission}`}
        id="mision"
        aria-labelledby="mission-title"
        tabIndex={-1}
      >
        <div className={styles.missionCopy}>
          <h2 id="mission-title">Misión</h2>
          <p>{libraryMission}</p>
        </div>
        <div className={styles.missionTrack} aria-hidden="true">
          <svg
            className={styles.trackLine}
            viewBox="0 0 72 280"
            preserveAspectRatio="none"
            fill="none"
          >
            <path className={styles.trackBase} d="M12 0V45C12 86 60 94 60 139S12 191 12 233V280" />
            <path
              className={styles.trackInk}
              data-mission-trace
              d="M12 0V45C12 86 60 94 60 139S12 191 12 233V280"
              pathLength="1"
            />
            <ellipse cx="12" cy="46" rx="4.5" ry="4.5" />
            <ellipse cx="60" cy="139" rx="4.5" ry="4.5" />
            <ellipse cx="12" cy="233" rx="4.5" ry="4.5" />
          </svg>
          <ol className={styles.trackWords}>
            <li>Acceso</li>
            <li>Conservación</li>
            <li>Difusión</li>
          </ol>
        </div>
      </section>

      <section className={styles.vision} id="vision" aria-labelledby="vision-title" tabIndex={-1}>
        <div className="site-container">
          <figure className={styles.visionPhoto}>
            <Image
              src="/images/uam-library/estudiantes-biblioteca.jpg"
              alt="Estudiantes de la Universidad Americana trabajando juntos"
              width={1248}
              height={624}
              sizes="(max-width: 1290px) calc(100vw - 2.5rem), 1248px"
            />
          </figure>
          <div className={styles.visionCopy}>
            <h2 id="vision-title">Visión</h2>
            <div>
              <p>{libraryVision}</p>
            </div>
          </div>
        </div>
      </section>

      <section
        className={`site-container ${styles.team}`}
        id="equipo"
        aria-labelledby="team-title"
        tabIndex={-1}
      >
        <div className={styles.teamHeading}>
          <h2 id="team-title">Equipo de Biblioteca</h2>
          <SourceLink anchor="thegem-heading-ca6dc31">Ficha en Biblioteca UAM</SourceLink>
        </div>
        <TeamDesk team={libraryTeam} />
      </section>

      <nav className={`site-container ${styles.related}`} aria-label="Secciones de la Biblioteca">
        {librarySectionLinks
          .filter(({ href }) => href !== "/biblioteca")
          .map(({ href, label }) => (
            <Link key={href} href={href}>
              {label} <ArrowRight aria-hidden="true" />
            </Link>
          ))}
      </nav>
    </div>
  );
}

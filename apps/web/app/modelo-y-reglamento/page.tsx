import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { librarySectionLinks } from "@/lib/official-content";
import { Bookshelf } from "./bookshelf";
import styles from "./library-documents.module.css";

export const metadata: Metadata = {
  title: "Modelo y reglamento",
  description: "Documentos de la Biblioteca Pablo Antonio Cuadra.",
  alternates: { canonical: "/modelo-y-reglamento" }
};

export default function LibraryModelPage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={`site-container ${styles.heroInner}`}>
          <nav className={styles.breadcrumb} aria-label="Migas de pan">
            <Link href="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Modelo y reglamento</span>
          </nav>
          <span className={styles.eyebrow}>Biblioteca Pablo Antonio Cuadra</span>
          <h1>Modelo y reglamento</h1>
          <BookOpen className={styles.heroMark} aria-hidden="true" strokeWidth={0.45} />
        </div>
      </header>
      <section className={`site-container ${styles.collection}`} aria-labelledby="documentos">
        <div className={styles.collectionHeading}>
          <h2 id="documentos">Documentos de Biblioteca</h2>
          <span>02 documentos</span>
        </div>
        <Bookshelf />
        <nav className={styles.sectionNav} aria-label="En esta sección">
          {librarySectionLinks
            .filter((link) => link.href !== "/modelo-y-reglamento")
            .map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
        </nav>
      </section>
    </div>
  );
}

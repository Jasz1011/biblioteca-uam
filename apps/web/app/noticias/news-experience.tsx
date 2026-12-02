"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe, Newspaper, Search, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { ErrorState } from "@biblioteca-uam/ui";
import { communitySectionLinks, officialNewsArchiveUrl } from "@/lib/official-content";
import { officialNews } from "@/lib/official-news";
import type { NewsArticle } from "@/lib/types";
import styles from "./news.module.css";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-NI");
}

export function NewsExperience({
  portalArticles,
  apiUnavailable
}: {
  portalArticles: readonly NewsArticle[];
  apiUnavailable: boolean;
}) {
  const reduced = Boolean(useReducedMotion());
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmed = query.trim();
  const normalized = normalize(trimmed);
  const isFiltering = normalized.length > 0;

  const filteredOfficial = useMemo(() => {
    if (!isFiltering) return officialNews;
    return officialNews.filter((item) => normalize(item.title).includes(normalized));
  }, [isFiltering, normalized]);

  const filteredPortal = useMemo(() => {
    if (!isFiltering) return portalArticles;
    return portalArticles.filter((item) =>
      normalize(`${item.title} ${item.excerpt} ${item.category?.name ?? ""}`).includes(normalized)
    );
  }, [isFiltering, normalized, portalArticles]);

  const leadOfficial = !isFiltering ? filteredOfficial[0] : undefined;
  const secondaryOfficial = !isFiltering ? filteredOfficial.slice(1) : filteredOfficial;
  const totalMatches = filteredOfficial.length + filteredPortal.length;

  const clearSearch = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <div className={styles.page}>
      {/* 1. Cabecera editorial de gaceta */}
      <header className={styles.hero}>
        <div className={styles.heroAccent} aria-hidden="true" />
        <div className={`site-container ${styles.heroInner}`}>
          <nav className={styles.breadcrumb} aria-label="Migas de pan">
            <Link href="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Noticias</span>
          </nav>

          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <Newspaper aria-hidden="true" />
                <span>Biblioteca Pablo Antonio Cuadra</span>
              </p>
              <h1>Noticias</h1>
              <p className={styles.lead}>
                Publicaciones del archivo de la Biblioteca UAM y novedades del portal.
              </p>
            </div>

            <div className={styles.heroTools}>
              <div className={styles.searchBox}>
                <label className="sr-only" htmlFor="news-filter">
                  Filtrar noticias por título
                </label>
                <Search className={styles.searchIcon} aria-hidden="true" />
                <input
                  ref={inputRef}
                  id="news-filter"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Filtrar noticias (ej. Digitalia, APA, Club)…"
                  autoComplete="off"
                />
                {query ? (
                  <button
                    type="button"
                    className={styles.clearButton}
                    onClick={clearSearch}
                    aria-label="Limpiar filtro"
                  >
                    <X aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className={styles.heroMeta} aria-live="polite">
                <span>
                  {isFiltering
                    ? `${totalMatches} ${totalMatches === 1 ? "coincidencia" : "coincidencias"} para «${trimmed}»`
                    : `${officialNews.length} notas del archivo UAM${portalArticles.length ? ` · ${portalArticles.length} del portal` : ""}`}
                </span>
                <a
                  href={officialNewsArchiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.archiveLink}
                >
                  <span>Archivo en Biblioteca UAM</span>
                  <ArrowUpRight aria-hidden="true" />
                  <span className="sr-only"> (se abre en una nueva pestaña)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className={`site-container ${styles.main}`}>
        {/* 2. Portada editorial del archivo de Biblioteca UAM */}
        {filteredOfficial.length > 0 ? (
          <section className={styles.section} aria-labelledby="official-archive-heading">
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>uam.edu.ni · archivo publicado</p>
                <h2 id="official-archive-heading">Archivo de Biblioteca UAM</h2>
              </div>
              <span className={styles.sectionBadge}>
                {String(filteredOfficial.length).padStart(2, "0")}{" "}
                {filteredOfficial.length === 1 ? "nota" : "notas"}
              </span>
            </div>

            {leadOfficial ? (
              <motion.article
                className={styles.leadStory}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <a
                  href={leadOfficial.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.leadLink}
                >
                  <figure className={styles.leadMedia}>
                    <Image
                      src={leadOfficial.image}
                      alt={leadOfficial.imageAlt}
                      width={leadOfficial.imageWidth}
                      height={leadOfficial.imageHeight}
                      priority
                      unoptimized
                    />
                    <span className={styles.leadOrdinal} aria-hidden="true">
                      01
                    </span>
                  </figure>

                  <div className={styles.leadCopy}>
                    <span className={styles.sourcePill}>
                      <Globe aria-hidden="true" />
                      <span>uam.edu.ni</span>
                    </span>
                    <h3>{leadOfficial.title}</h3>
                    <p className={styles.leadSourceNote}>Universidad Americana · Nota externa</p>
                    <span className={styles.leadCta} aria-hidden="true">
                      <span>Leer nota en uam.edu.ni</span>
                      <ArrowUpRight />
                    </span>
                    <span className="sr-only"> (se abre en una nueva pestaña)</span>
                  </div>
                </a>
              </motion.article>
            ) : null}

            {secondaryOfficial.length > 0 ? (
              <ol className={styles.storyGrid} aria-label="Notas del archivo de Biblioteca UAM">
                {secondaryOfficial.map((item, idx) => {
                  const ordinal = isFiltering ? idx + 1 : idx + 2;
                  return (
                    <motion.li
                      key={item.id}
                      initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={
                        reduced
                          ? { duration: 0 }
                          : {
                              duration: 0.28,
                              delay: Math.min(idx * 0.05, 0.22),
                              ease: [0.22, 1, 0.36, 1]
                            }
                      }
                    >
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.storyCard}
                      >
                        <figure className={styles.storyMedia}>
                          <Image
                            src={item.image}
                            alt={item.imageAlt}
                            width={item.imageWidth}
                            height={item.imageHeight}
                            unoptimized
                          />
                          <span className={styles.storyOrdinal} aria-hidden="true">
                            {String(ordinal).padStart(2, "0")}
                          </span>
                        </figure>

                        <div className={styles.storyBody}>
                          <span className={styles.sourceHost}>
                            <Globe aria-hidden="true" />
                            <span>uam.edu.ni</span>
                          </span>
                          <h3>{item.title}</h3>
                          <span className={styles.storyFooter} aria-hidden="true">
                            <span>Leer en uam.edu.ni</span>
                            <ArrowUpRight />
                          </span>
                          <span className="sr-only"> (se abre en una nueva pestaña)</span>
                        </div>
                      </a>
                    </motion.li>
                  );
                })}
              </ol>
            ) : null}
          </section>
        ) : null}

        {/* 3. Publicaciones dinámicas del portal (API RF-06) */}
        {apiUnavailable || filteredPortal.length > 0 ? (
          <section className={styles.section} aria-labelledby="portal-news-heading">
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>Portal Biblioteca UAM</p>
                <h2 id="portal-news-heading">Publicaciones del portal</h2>
              </div>
            </div>

            {apiUnavailable ? (
              <div className={styles.errorWrap}>
                <ErrorState title="No pudimos cargar las noticias del portal">
                  Las notas del archivo institucional siguen disponibles arriba. Volvé a cargar la
                  página para reintentar.
                </ErrorState>
              </div>
            ) : (
              <ol className={styles.portalGrid} aria-label="Noticias publicadas en el portal">
                {filteredPortal.map((item) => (
                  <li key={item.id}>
                    <Link href={`/noticias/${item.slug}`} className={styles.portalCard}>
                      <span className={styles.portalMeta}>
                        {item.category?.name ?? "Biblioteca UAM"}
                      </span>
                      <h3>{item.title}</h3>
                      <p>{item.excerpt}</p>
                      <span className={styles.portalAction} aria-hidden="true">
                        <span>Leer noticia</span>
                        <ArrowRight />
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ) : null}

        {/* Estado vacío cuando el filtro no coincide */}
        {isFiltering && totalMatches === 0 ? (
          <div className={styles.emptyState}>
            <Search aria-hidden="true" />
            <div>
              <h2>Sin coincidencias para «{trimmed}»</h2>
              <p>Probá con otra palabra clave o volvé a mostrar todas las publicaciones.</p>
            </div>
            <button type="button" onClick={clearSearch}>
              Ver todas las noticias
            </button>
          </div>
        ) : null}

        {/* 4. Cierre visual: Club de Lectura + Archivo oficial */}
        <section className={styles.clubBand} aria-labelledby="club-band-title">
          <figure className={styles.clubMedia}>
            <Image
              src="/images/uam-library/club-de-lectura.jpg"
              alt="Integrantes del Club de Lectura UAM reunidos en la Biblioteca"
              width={2048}
              height={1365}
              sizes="(max-width: 860px) 100vw, 48vw"
            />
          </figure>
          <div className={styles.clubCopy}>
            <p className={styles.clubKicker}>Comunidad lectora · Biblioteca UAM</p>
            <h2 id="club-band-title">Club de Lectura UAM</h2>
            <p>
              Cultiva el hábito de lectura y conocé técnicas que te ayudarán en tu día a día junto
              a estudiantes de la Universidad Americana.
            </p>
            <div className={styles.clubActions}>
              <a
                className={styles.clubPrimary}
                href="https://chat.whatsapp.com/GGBmOQa4L1wG5o3YRGDf65"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Sumate al club en WhatsApp</span>
                <ArrowUpRight aria-hidden="true" />
                <span className="sr-only"> (se abre en una nueva pestaña)</span>
              </a>
              <Link className={styles.clubSecondary} href="/eventos">
                <span>Ver calendario de eventos</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Navegación inferior */}
        <footer className={styles.bottomBar}>
          <nav className={styles.relatedLinks} aria-label="Otras secciones de comunidad">
            {communitySectionLinks
              .filter((link) => link.href !== "/noticias")
              .map((link) => (
                <Link key={link.href} href={link.href}>
                  <span>{link.label}</span>
                  <ArrowRight aria-hidden="true" />
                </Link>
              ))}
          </nav>

          <a
            className={styles.sourceRef}
            href={officialNewsArchiveUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Abrir archivo en Biblioteca UAM</span>
            <ArrowUpRight aria-hidden="true" />
            <span className="sr-only"> (se abre en una nueva pestaña)</span>
          </a>
        </footer>
      </div>
    </div>
  );
}

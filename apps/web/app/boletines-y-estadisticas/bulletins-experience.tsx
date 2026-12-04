"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Download,
  FileText,
  GalleryHorizontalEnd,
  LayoutGrid,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { discoverySectionLinks } from "@/lib/official-content";
import {
  bulletinIssues,
  monthlyStatistics,
  officialBulletinsArchiveUrl,
  type BulletinIssue,
  type MonthlyStatistic
} from "./bulletins-data";
import styles from "./bulletins.module.css";

const yearFilters = ["all", 2024, 2023, 2022] as const;
type YearFilter = (typeof yearFilters)[number];

const statPeriods = [
  { id: 2026 as const, label: "I semestre 2026", range: "Ene – Jun" },
  { id: 2025 as const, label: "II semestre 2025", range: "Jul – Nov" }
] as const;

const heroStackIssues: readonly BulletinIssue[] = [
  bulletinIssues[8]!, // I semestre 2022
  bulletinIssues[3]!, // IV trimestre 2023
  bulletinIssues[1]! // II trimestre 2024
];

const lightboxZoomSteps = [1, 1.45, 1.9] as const;

export function BulletinsExperience() {
  const reduced = Boolean(useReducedMotion());
  const [yearFilter, setYearFilter] = useState<YearFilter>("all");
  const [statYear, setStatYear] = useState<2026 | 2025>(2026);
  const [statView, setStatView] = useState<"showcase" | "mosaic">("showcase");
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxStat, setLightboxStat] = useState<MonthlyStatistic | null>(null);
  const [lightboxZoomIdx, setLightboxZoomIdx] = useState(0);

  const monthTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lightboxOpenerRef = useRef<HTMLButtonElement | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);

  const visibleBulletins = useMemo(
    () =>
      yearFilter === "all"
        ? bulletinIssues
        : bulletinIssues.filter((issue) => issue.year === yearFilter),
    [yearFilter]
  );

  const periodStats = useMemo(
    () => monthlyStatistics.filter((item) => item.year === statYear),
    [statYear]
  );

  const safeIndex = Math.min(activeIndex, Math.max(0, periodStats.length - 1));
  const activeStat = periodStats[safeIndex] ?? periodStats[0]!;
  const prevIndex = (safeIndex - 1 + periodStats.length) % periodStats.length;
  const nextIndex = (safeIndex + 1) % periodStats.length;
  const prevStat = periodStats[prevIndex]!;
  const nextStat = periodStats[nextIndex]!;
  const lightboxZoom = lightboxZoomSteps[lightboxZoomIdx] ?? 1;

  const switchStatYear = (nextYear: 2026 | 2025) => {
    setStatYear(nextYear);
    setActiveIndex(0);
  };

  const selectStatInPeriod = (index: number) => {
    const normalized = (index + periodStats.length) % periodStats.length;
    setActiveIndex(normalized);
  };

  const openLightbox = (stat: MonthlyStatistic, opener?: HTMLButtonElement | null) => {
    if (opener) lightboxOpenerRef.current = opener;
    setLightboxZoomIdx(0);
    setLightboxStat(stat);
  };

  const closeLightbox = () => {
    setLightboxStat(null);
    setLightboxZoomIdx(0);
    requestAnimationFrame(() => lightboxOpenerRef.current?.focus());
  };

  useEffect(() => {
    if (!lightboxStat) return;
    lightboxCloseRef.current?.focus();

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxStat(null);
        setLightboxZoomIdx(0);
        requestAnimationFrame(() => lightboxOpenerRef.current?.focus());
      } else if (event.key === "ArrowRight") {
        const currentAllIdx = monthlyStatistics.findIndex((s) => s.id === lightboxStat.id);
        const nextStatItem =
          monthlyStatistics[(currentAllIdx + 1) % monthlyStatistics.length] ?? lightboxStat;
        setLightboxStat(nextStatItem);
        setLightboxZoomIdx(0);
      } else if (event.key === "ArrowLeft") {
        const currentAllIdx = monthlyStatistics.findIndex((s) => s.id === lightboxStat.id);
        const prevStatItem =
          monthlyStatistics[
            (currentAllIdx - 1 + monthlyStatistics.length) % monthlyStatistics.length
          ] ?? lightboxStat;
        setLightboxStat(prevStatItem);
        setLightboxZoomIdx(0);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxStat]);

  const handleMonthKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIdx: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIdx = (index + 1) % periodStats.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIdx = (index - 1 + periodStats.length) % periodStats.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = periodStats.length - 1;
    }
    if (nextIdx === undefined) return;
    event.preventDefault();
    selectStatInPeriod(nextIdx);
    monthTabRefs.current[nextIdx]?.focus();
  };

  const stepLightbox = (delta: number) => {
    if (!lightboxStat) return;
    const idx = monthlyStatistics.findIndex((s) => s.id === lightboxStat.id);
    const nextItem =
      monthlyStatistics[(idx + delta + monthlyStatistics.length) % monthlyStatistics.length];
    if (!nextItem) return;
    setLightboxStat(nextItem);
    setLightboxZoomIdx(0);
  };

  return (
    <div className={styles.page}>
      {/* 1. Cabecera editorial con abanico de portadas reales */}
      <header className={styles.hero}>
        <div className={styles.heroRibbon} aria-hidden="true" />
        <div className={`site-container ${styles.heroInner}`}>
          <nav className={styles.breadcrumb} aria-label="Migas de pan">
            <Link href="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Boletines y estadísticas</span>
          </nav>

          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>Biblioteca Pablo Antonio Cuadra</p>
              <h1>Boletines y estadísticas</h1>
              <p className={styles.lead}>
                Publicaciones periódicas y reportes visuales de servicios físicos y digitales de la
                Biblioteca UAM.
              </p>

              <div className={styles.jumpRow}>
                <a className={styles.jumpPrimary} href="#boletines">
                  <BookOpen aria-hidden="true" />
                  <span>Boletines bibliográficos</span>
                  <span className={styles.jumpCount}>{bulletinIssues.length}</span>
                  <ArrowDown aria-hidden="true" />
                </a>
                <a className={styles.jumpSecondary} href="#estadisticas">
                  <BarChart3 aria-hidden="true" />
                  <span>Estadísticas</span>
                  <span className={styles.jumpCount}>{monthlyStatistics.length}</span>
                  <ArrowDown aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className={styles.heroStack} aria-hidden="true">
              {heroStackIssues.map((issue, idx) => (
                <figure key={issue.id} className={styles.stackCard} data-pos={idx}>
                  <Image
                    src={issue.cover}
                    alt=""
                    width={issue.coverWidth}
                    height={issue.coverHeight}
                    priority={idx === 2}
                    unoptimized
                  />
                </figure>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* 2. Hemeroteca visual de Boletines bibliográficos */}
      <section
        id="boletines"
        className={`site-container ${styles.section}`}
        aria-labelledby="bulletins-heading"
      >
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionKicker}>Archivo editorial · 2022–2024</p>
            <h2 id="bulletins-heading">Boletines bibliográficos</h2>
          </div>

          <div className={styles.yearTabs} role="group" aria-label="Filtrar boletines por año">
            {yearFilters.map((year) => {
              const selected = yearFilter === year;
              const count =
                year === "all"
                  ? bulletinIssues.length
                  : bulletinIssues.filter((issue) => issue.year === year).length;

              return (
                <button
                  key={year}
                  type="button"
                  aria-pressed={selected}
                  className={styles.yearTab}
                  onClick={() => setYearFilter(year)}
                >
                  {selected ? (
                    <motion.span
                      layoutId="activeBulletinYear"
                      className={styles.yearTabBg}
                      transition={
                        reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className={styles.yearTabText}>
                    {year === "all" ? "Todos" : year}
                    <small>{count}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <ol className={styles.bulletinGrid} aria-label="Ediciones de boletines bibliográficos">
          {visibleBulletins.map((issue, idx) => (
            <motion.li
              key={issue.id}
              layout={!reduced}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: 0.28, delay: Math.min(idx * 0.04, 0.24), ease: [0.22, 1, 0.36, 1] }
              }
            >
              <article className={styles.bulletinCard}>
                <div className={styles.coverFrame}>
                  <Image
                    src={issue.cover}
                    alt={`Portada de Boletín bibliográfico ${issue.title}`}
                    width={issue.coverWidth}
                    height={issue.coverHeight}
                    className={styles.coverImage}
                    unoptimized
                  />
                  <span className={styles.coverYear}>{issue.year}</span>
                </div>

                <div className={styles.bulletinBody}>
                  <div className={styles.bulletinMeta}>
                    <span>{issue.periodLabel}</span>
                    {issue.pdfSizeLabel ? (
                      <span className={styles.pdfChip}>
                        <FileText aria-hidden="true" />
                        PDF · {issue.pdfSizeLabel}
                      </span>
                    ) : (
                      <span className={styles.coverOnlyChip}>Portada en archivo</span>
                    )}
                  </div>

                  <h3>Boletín bibliográfico · {issue.title}</h3>

                  {issue.pdfUrl ? (
                    <a
                      className={styles.bulletinAction}
                      href={issue.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Abrir PDF en Biblioteca UAM</span>
                      <ArrowUpRight aria-hidden="true" />
                      <span className="sr-only">
                        {" "}
                        ({issue.pdfSizeLabel}, se abre en una nueva pestaña)
                      </span>
                    </a>
                  ) : (
                    <a
                      className={`${styles.bulletinAction} ${styles.bulletinActionSecondary}`}
                      href={issue.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Consultar ficha en Biblioteca UAM</span>
                      <ArrowUpRight aria-hidden="true" />
                      <span className="sr-only"> (se abre en una nueva pestaña)</span>
                    </a>
                  )}
                </div>
              </article>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* 3. Sala nocturna de exposición de Estadísticas (Coverflow 3 láminas + Mosaico) */}
      <section
        id="estadisticas"
        className={styles.statsPavilion}
        aria-labelledby="statistics-heading"
      >
        <div className={styles.pavilionGlow} aria-hidden="true" />
        <div className={`site-container ${styles.pavilionInner}`}>
          <header className={styles.pavilionHeader}>
            <div className={styles.pavilionIntro}>
              <p className={styles.pavilionKicker}>Infografías mensuales de servicios</p>
              <h2 id="statistics-heading">Estadísticas</h2>
            </div>

            <div className={styles.pavilionControls}>
              <div className={styles.semesterSwitch} role="group" aria-label="Elegir semestre">
                {statPeriods.map((period) => {
                  const selected = statYear === period.id;
                  return (
                    <button
                      key={period.id}
                      type="button"
                      aria-pressed={selected}
                      className={styles.semesterButton}
                      onClick={() => switchStatYear(period.id)}
                    >
                      {selected ? (
                        <motion.span
                          layoutId="activeStatSemester"
                          className={styles.semesterBg}
                          transition={
                            reduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 360, damping: 30 }
                          }
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className={styles.semesterLabel}>
                        <strong>{period.label}</strong>
                        <small>{period.range}</small>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className={styles.viewSwitch} role="group" aria-label="Modo de exhibición">
                <button
                  type="button"
                  aria-pressed={statView === "showcase"}
                  onClick={() => setStatView("showcase")}
                >
                  <GalleryHorizontalEnd aria-hidden="true" />
                  <span>Exhibición</span>
                </button>
                <button
                  type="button"
                  aria-pressed={statView === "mosaic"}
                  onClick={() => setStatView("mosaic")}
                >
                  <LayoutGrid aria-hidden="true" />
                  <span>Mosaico</span>
                </button>
              </div>
            </div>
          </header>

          {statView === "showcase" ? (
            <div className={styles.showcaseWrap}>
              {/* Carril limpio de los meses del semestre activo */}
              <div
                className={styles.monthPills}
                role="tablist"
                aria-label={`Meses de ${activeStat.semesterLabel}`}
              >
                {periodStats.map((stat, index) => {
                  const selected = index === safeIndex;
                  return (
                    <button
                      key={stat.id}
                      ref={(node) => {
                        monthTabRefs.current[index] = node;
                      }}
                      id={`stat-tab-${stat.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`stat-panel-${stat.id}`}
                      tabIndex={selected ? 0 : -1}
                      className={styles.monthPill}
                      onClick={() => selectStatInPeriod(index)}
                      onKeyDown={(event) => handleMonthKeyDown(event, index)}
                    >
                      {selected ? (
                        <motion.span
                          layoutId="activeMonthPill"
                          className={styles.monthPillBg}
                          transition={
                            reduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 380, damping: 32 }
                          }
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className={styles.monthPillText}>
                        <small>{String(index + 1).padStart(2, "0")}</small>
                        <strong>{stat.month}</strong>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Escenario de 3 láminas: anterior / centro protagonista / siguiente */}
              <div
                id={`stat-panel-${activeStat.id}`}
                role="tabpanel"
                aria-labelledby={`stat-tab-${activeStat.id}`}
                className={styles.coverflowStage}
              >
                {/* Lámina previa en perspectiva */}
                <button
                  type="button"
                  className={`${styles.sidePoster} ${styles.sidePosterPrev}`}
                  onClick={() => selectStatInPeriod(prevIndex)}
                  aria-label={`Ver infografía anterior: ${prevStat.month} ${prevStat.year}`}
                >
                  <span className={styles.sidePosterBadge}>
                    <ArrowLeft aria-hidden="true" /> {prevStat.month}
                  </span>
                  <Image
                    src={prevStat.image}
                    alt=""
                    width={prevStat.width}
                    height={prevStat.height}
                    unoptimized
                  />
                </button>

                {/* Lámina principal completa sin scroll atrapado */}
                <div className={styles.centerPosterWrap}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeStat.id}
                      className={styles.centerPoster}
                      initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -10 }}
                      transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <button
                        type="button"
                        className={styles.posterTrigger}
                        onClick={(event) => openLightbox(activeStat, event.currentTarget)}
                        aria-label={`Ampliar en pantalla completa: ${activeStat.month} ${activeStat.year}`}
                      >
                        <Image
                          src={activeStat.image}
                          alt={`Estadísticas de servicios digitales y físicos de Biblioteca UAM — ${activeStat.month} ${activeStat.year}`}
                          width={activeStat.width}
                          height={activeStat.height}
                          className={styles.centerPosterImg}
                          unoptimized
                        />
                        <span className={styles.posterZoomHint} aria-hidden="true">
                          <Maximize2 />
                          <span>Ampliar</span>
                        </span>
                      </button>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Lámina siguiente en perspectiva */}
                <button
                  type="button"
                  className={`${styles.sidePoster} ${styles.sidePosterNext}`}
                  onClick={() => selectStatInPeriod(nextIndex)}
                  aria-label={`Ver siguiente infografía: ${nextStat.month} ${nextStat.year}`}
                >
                  <span className={styles.sidePosterBadge}>
                    {nextStat.month} <ArrowRight aria-hidden="true" />
                  </span>
                  <Image
                    src={nextStat.image}
                    alt=""
                    width={nextStat.width}
                    height={nextStat.height}
                    unoptimized
                  />
                </button>
              </div>

              {/* Barra flotante inferior minimalista */}
              <div className={styles.stageDock}>
                <div className={styles.dockNav}>
                  <button
                    type="button"
                    className={styles.dockCircle}
                    onClick={() => selectStatInPeriod(safeIndex - 1)}
                    aria-label="Mes anterior"
                  >
                    <ArrowLeft aria-hidden="true" />
                  </button>
                  <div className={styles.dockTitle} aria-live="polite">
                    <strong>
                      {activeStat.month} {activeStat.year}
                    </strong>
                    <span>
                      {String(safeIndex + 1).padStart(2, "0")} /{" "}
                      {String(periodStats.length).padStart(2, "0")} · {activeStat.semesterLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={styles.dockCircle}
                    onClick={() => selectStatInPeriod(safeIndex + 1)}
                    aria-label="Mes siguiente"
                  >
                    <ArrowRight aria-hidden="true" />
                  </button>
                </div>

                <div className={styles.dockActions}>
                  <button
                    type="button"
                    className={styles.dockPrimary}
                    onClick={(event) => openLightbox(activeStat, event.currentTarget)}
                  >
                    <Maximize2 aria-hidden="true" />
                    <span>Leer a detalle</span>
                  </button>
                  <a
                    className={styles.dockGhost}
                    href={activeStat.image}
                    download={`estadisticas-biblioteca-${activeStat.id}.jpg`}
                  >
                    <Download aria-hidden="true" />
                    <span>Descargar</span>
                  </a>
                  <a
                    className={styles.dockGhost}
                    href={activeStat.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Original UAM</span>
                    <ArrowUpRight aria-hidden="true" />
                    <span className="sr-only"> (se abre en una nueva pestaña)</span>
                  </a>
                </div>
              </div>
            </div>
          ) : (
            /* Modo Mosaico: muro de afiches de exposición */
            <ol
              className={styles.mosaicGrid}
              aria-label={`Infografías de ${statYear === 2026 ? "I semestre 2026" : "II semestre 2025"}`}
            >
              {periodStats.map((stat, idx) => (
                <motion.li
                  key={stat.id}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          duration: 0.28,
                          delay: Math.min(idx * 0.045, 0.24),
                          ease: [0.22, 1, 0.36, 1]
                        }
                  }
                >
                  <article className={styles.mosaicCard}>
                    <button
                      type="button"
                      className={styles.mosaicPosterButton}
                      onClick={(event) => {
                        setActiveIndex(idx);
                        openLightbox(stat, event.currentTarget);
                      }}
                      aria-label={`Ampliar infografía de ${stat.month} ${stat.year}`}
                    >
                      <Image
                        src={stat.image}
                        alt={`Estadísticas de Biblioteca UAM — ${stat.month} ${stat.year}`}
                        width={stat.width}
                        height={stat.height}
                        className={styles.mosaicImg}
                        unoptimized
                      />
                      <span className={styles.mosaicHoverPill} aria-hidden="true">
                        <Maximize2 /> Ampliar
                      </span>
                    </button>

                    <div className={styles.mosaicFoot}>
                      <div>
                        <strong>
                          {stat.month} {stat.year}
                        </strong>
                        <span>{stat.semesterLabel}</span>
                      </div>
                      <div className={styles.mosaicLinks}>
                        <a
                          href={stat.image}
                          download={`estadisticas-biblioteca-${stat.id}.jpg`}
                          aria-label={`Descargar infografía de ${stat.month} ${stat.year}`}
                        >
                          <Download aria-hidden="true" />
                        </a>
                        <a
                          href={stat.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Abrir original en Biblioteca UAM — ${stat.month} ${stat.year} (nueva pestaña)`}
                        >
                          <ArrowUpRight aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                </motion.li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {/* 4. Navegación inferior */}
      <footer className={`site-container ${styles.bottomBar}`}>
        <nav className={styles.relatedLinks} aria-label="Otras secciones de descubrimiento">
          {discoverySectionLinks
            .filter((link) => link.href !== "/boletines-y-estadisticas")
            .map((link) => (
              <Link key={link.href} href={link.href}>
                <span>{link.label}</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            ))}
        </nav>

        <a
          className={styles.sourceRef}
          href={officialBulletinsArchiveUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Ver archivo en Biblioteca UAM</span>
          <ArrowUpRight aria-hidden="true" />
          <span className="sr-only"> (se abre en una nueva pestaña)</span>
        </a>
      </footer>

      {/* Lightbox de pantalla completa con zoom real */}
      <AnimatePresence>
        {lightboxStat ? (
          <motion.div
            className={styles.lightboxBackdrop}
            role="dialog"
            aria-modal="true"
            aria-label={`Infografía de ${lightboxStat.month} ${lightboxStat.year}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.18 }}
            onClick={(event) => {
              if (event.target === event.currentTarget) closeLightbox();
            }}
          >
            <div className={styles.lightboxBar}>
              <div className={styles.lightboxHeading}>
                <strong>
                  {lightboxStat.month} {lightboxStat.year}
                </strong>
                <span>{lightboxStat.semesterLabel}</span>
              </div>

              <div className={styles.lightboxActions}>
                <button
                  type="button"
                  onClick={() => setLightboxZoomIdx((z) => Math.max(0, z - 1))}
                  disabled={lightboxZoomIdx === 0}
                  aria-label="Alejar"
                >
                  <ZoomOut aria-hidden="true" />
                </button>
                <span className={styles.lightboxZoomLabel}>{Math.round(lightboxZoom * 100)} %</span>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxZoomIdx((z) => Math.min(lightboxZoomSteps.length - 1, z + 1))
                  }
                  disabled={lightboxZoomIdx === lightboxZoomSteps.length - 1}
                  aria-label="Acercar"
                >
                  <ZoomIn aria-hidden="true" />
                </button>
                <span className={styles.lightboxSep} aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  aria-label="Infografía anterior"
                >
                  <ArrowLeft aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  aria-label="Infografía siguiente"
                >
                  <ArrowRight aria-hidden="true" />
                </button>
                <a
                  href={lightboxStat.image}
                  download={`estadisticas-biblioteca-${lightboxStat.id}.jpg`}
                  aria-label="Descargar infografía"
                >
                  <Download aria-hidden="true" />
                </a>
                <button
                  ref={lightboxCloseRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Cerrar vista ampliada"
                >
                  <X aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className={styles.lightboxBody}>
              <div
                className={styles.lightboxCanvas}
                style={{
                  width: `min(${Math.round(52 * lightboxZoom)}rem, ${Math.round(100 * lightboxZoom)}%)`
                }}
              >
                <Image
                  src={lightboxStat.image}
                  alt={`Estadísticas de Biblioteca UAM — ${lightboxStat.month} ${lightboxStat.year}`}
                  width={lightboxStat.width}
                  height={lightboxStat.height}
                  className={styles.lightboxImage}
                  unoptimized
                />
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { officialNews } from "@/lib/official-news";
import styles from "./home-news-events.module.css";

const weekdayHeaders = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;

const monthFormatter = new Intl.DateTimeFormat("es-NI", {
  month: "long",
  year: "numeric",
  timeZone: "UTC"
});

const fullDateFormatter = new Intl.DateTimeFormat("es-NI", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC"
});

type CalendarCell = {
  key: string;
  day: number;
  inCurrentMonth: boolean;
  iso: string;
};

function parseIsoParts(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return {
    year: y || 2026,
    month: (m || 1) - 1,
    day: d || 1
  };
}

function toIso(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const prevMonthDays = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();

  // Monday = 0 ... Sunday = 6
  const startOffset = (firstOfMonth.getUTCDay() + 6) % 7;
  const cells: CalendarCell[] = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const prevDate = new Date(Date.UTC(year, monthIndex - 1, day));
    const iso = toIso(prevDate.getUTCFullYear(), prevDate.getUTCMonth(), day);
    cells.push({ key: `prev-${iso}`, day, inCurrentMonth: false, iso });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toIso(year, monthIndex, day);
    cells.push({ key: `cur-${iso}`, day, inCurrentMonth: true, iso });
  }

  const totalCells = cells.length <= 35 ? 35 : 42;
  let nextDay = 1;
  while (cells.length < totalCells) {
    const nextDate = new Date(Date.UTC(year, monthIndex + 1, nextDay));
    const iso = toIso(nextDate.getUTCFullYear(), nextDate.getUTCMonth(), nextDay);
    cells.push({ key: `next-${iso}`, day: nextDay, inCurrentMonth: false, iso });
    nextDay++;
  }

  return cells;
}

function capitalize(text: string): string {
  return text.length ? text[0]!.toUpperCase() + text.slice(1) : text;
}

export function HomeNewsEvents({ todayIso }: { todayIso: string }) {
  const reduced = Boolean(useReducedMotion());
  const today = useMemo(() => parseIsoParts(todayIso), [todayIso]);

  const [viewYear, setViewYear] = useState(today.year);
  const [viewMonth, setViewMonth] = useState(today.month);
  const [selectedIso, setSelectedIso] = useState(todayIso);
  const [activeNewsIndex, setActiveNewsIndex] = useState(0);

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthLabel = useMemo(
    () => capitalize(monthFormatter.format(new Date(Date.UTC(viewYear, viewMonth, 1)))),
    [viewYear, viewMonth]
  );

  const selectedLabel = useMemo(() => {
    const parts = parseIsoParts(selectedIso);
    return capitalize(
      fullDateFormatter.format(new Date(Date.UTC(parts.year, parts.month, parts.day)))
    );
  }, [selectedIso]);

  const isViewingTodayMonth = viewYear === today.year && viewMonth === today.month;
  const activeNews = officialNews[activeNewsIndex] ?? officialNews[0]!;

  const stepMonth = (delta: number) => {
    const target = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(target.getUTCFullYear());
    setViewMonth(target.getUTCMonth());
  };

  const goToday = () => {
    setViewYear(today.year);
    setViewMonth(today.month);
    setSelectedIso(todayIso);
  };

  const stepNews = (delta: number) => {
    setActiveNewsIndex((current) => (current + delta + officialNews.length) % officialNews.length);
  };

  return (
    <div className={styles.layout}>
      {/* 1. Calendario real interactivo de la portada */}
      <article className={styles.calendarCard} aria-label="Calendario de eventos">
        <div className={styles.calendarAura} aria-hidden="true" />

        <header className={styles.calendarHeader}>
          <div className={styles.calendarBadgeRow}>
            <span className={styles.calendarPill}>
              <CalendarDays aria-hidden="true" />
              <span>Agenda UAM</span>
            </span>

            {!isViewingTodayMonth ? (
              <button type="button" className={styles.todayChip} onClick={goToday}>
                Volver a hoy
              </button>
            ) : (
              <span className={styles.todayTag}>Hoy</span>
            )}
          </div>

          <div className={styles.monthBar}>
            <h3 className={styles.monthTitle} aria-live="polite">
              {monthLabel}
            </h3>
            <div className={styles.monthControls} role="group" aria-label="Cambiar de mes">
              <button
                type="button"
                onClick={() => stepMonth(-1)}
                aria-label="Mes anterior"
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => stepMonth(1)}
                aria-label="Mes siguiente"
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <div className={styles.calendarBody}>
          <div className={styles.weekdays} aria-hidden="true">
            {weekdayHeaders.map((dayName) => (
              <span key={dayName}>{dayName}</span>
            ))}
          </div>

          <div className={styles.daysGrid} role="group" aria-label={`Días de ${monthLabel}`}>
            {cells.map((cell) => {
              const isToday = cell.iso === todayIso;
              const isSelected = cell.iso === selectedIso;

              return (
                <button
                  key={cell.key}
                  type="button"
                  className={styles.dayCell}
                  data-outside={!cell.inCurrentMonth ? "true" : undefined}
                  data-today={isToday ? "true" : undefined}
                  data-selected={isSelected ? "true" : undefined}
                  aria-pressed={isSelected}
                  aria-label={`${cell.day} de ${monthLabel}${isToday ? ", hoy" : ""}`}
                  onClick={() => {
                    setSelectedIso(cell.iso);
                    if (!cell.inCurrentMonth) {
                      const parts = parseIsoParts(cell.iso);
                      setViewYear(parts.year);
                      setViewMonth(parts.month);
                    }
                  }}
                >
                  <span>{cell.day}</span>
                </button>
              );
            })}
          </div>
        </div>

        <footer className={styles.calendarFooter}>
          <p className={styles.selectedDate} aria-live="polite">
            {selectedLabel}
          </p>
          <Link className={styles.calendarCta} href="/eventos">
            <span>Calendario de eventos</span>
            <ArrowRight aria-hidden="true" />
          </Link>
        </footer>
      </article>

      {/* 2. Vitrina editorial de Noticias con fotos reales */}
      <div className={styles.newsDeck} aria-label="Noticias de Biblioteca UAM">
        <div className={styles.featuredStage}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={activeNews.id}
              className={styles.featuredCard}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: reduced ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <a
                href={activeNews.href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.featuredLink}
              >
                <figure className={styles.featuredMedia}>
                  <Image
                    src={activeNews.image}
                    alt={activeNews.imageAlt}
                    width={activeNews.imageWidth}
                    height={activeNews.imageHeight}
                    unoptimized
                  />
                  <span className={styles.featuredCount} aria-hidden="true">
                    {String(activeNewsIndex + 1).padStart(2, "0")} /{" "}
                    {String(officialNews.length).padStart(2, "0")}
                  </span>
                </figure>

                <div className={styles.featuredCopy}>
                  <span className={styles.sourcePill}>
                    <Globe aria-hidden="true" />
                    <span>uam.edu.ni</span>
                  </span>
                  <h3>{activeNews.title}</h3>
                  <span className={styles.featuredAction} aria-hidden="true">
                    <span>Leer nota en UAM</span>
                    <ArrowUpRight />
                  </span>
                  <span className="sr-only"> (se abre en una nueva pestaña)</span>
                </div>
              </a>
            </motion.article>
          </AnimatePresence>

          <div className={styles.featuredNav} role="group" aria-label="Cambiar noticia destacada">
            <button
              type="button"
              onClick={() => stepNews(-1)}
              aria-label="Noticia anterior"
            >
              <ArrowLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepNews(1)}
              aria-label="Noticia siguiente"
            >
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Lista editorial interactiva con miniaturas reales */}
        <ol className={styles.storyList} aria-label="Archivo reciente de noticias">
          {officialNews.map((item, index) => {
            const isActive = index === activeNewsIndex;
            return (
              <li
                key={item.id}
                className={styles.storyRow}
                data-active={isActive ? "true" : undefined}
              >
                <button
                  type="button"
                  className={styles.storySelect}
                  aria-pressed={isActive}
                  onClick={() => setActiveNewsIndex(index)}
                >
                  <span className={styles.storyThumb} aria-hidden="true">
                    <Image
                      src={item.image}
                      alt=""
                      width={item.imageWidth}
                      height={item.imageHeight}
                      unoptimized
                    />
                  </span>
                  <span className={styles.storyMeta}>
                    <small>{String(index + 1).padStart(2, "0")} · uam.edu.ni</small>
                    <strong>{item.title}</strong>
                  </span>
                </button>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.storyOpen}
                  aria-label={`Leer «${item.title}» en uam.edu.ni (se abre en una nueva pestaña)`}
                >
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

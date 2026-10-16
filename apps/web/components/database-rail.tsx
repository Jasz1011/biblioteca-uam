"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ExternalLink, Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { institutionalAccessUrl, subscriptionDatabases } from "@/lib/official-content";

const databases = subscriptionDatabases;
const autoPlayDelay = 6500;

function getCardScrollTarget(track: HTMLOListElement, card: HTMLLIElement) {
  const maxScroll = Math.max(track.scrollWidth - track.clientWidth, 0);
  const centered = card.offsetLeft - (track.clientWidth - card.clientWidth) / 2;
  return Math.min(Math.max(centered, 0), maxScroll);
}

export function DatabaseRail() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [pointerPaused, setPointerPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [visibilityPaused, setVisibilityPaused] = useState(false);
  const trackRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<Array<HTMLLIElement | null>>([]);
  const animationFrameRef = useRef(0);
  const settleTimerRef = useRef(0);
  const reduced = useReducedMotion();
  const autoPlayActive =
    !reduced && !manualPaused && !pointerPaused && !focusPaused && !visibilityPaused;

  const cancelProgrammaticScroll = useCallback(() => {
    window.cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = 0;
    trackRef.current?.style.removeProperty("scroll-snap-type");
  }, []);

  const goTo = useCallback(
    (requestedIndex: number) => {
      const index = Math.min(Math.max(requestedIndex, 0), databases.length - 1);
      const track = trackRef.current;
      const card = cardRefs.current[index];
      if (!track || !card) return;

      cancelProgrammaticScroll();
      window.clearTimeout(settleTimerRef.current);

      const target = getCardScrollTarget(track, card);
      setActiveIndex(index);

      if (reduced || Math.abs(track.scrollLeft - target) < 1) {
        track.scrollTo({ left: target, behavior: "auto" });
        return;
      }

      const start = track.scrollLeft;
      const distance = target - start;
      const duration = Math.min(480, Math.max(280, Math.abs(distance) * 0.08 + 280));
      const startedAt = performance.now();
      track.style.scrollSnapType = "none";

      const animate = (now: number) => {
        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - (1 - progress) ** 4;
        track.scrollLeft = start + distance * eased;

        if (progress < 1) {
          animationFrameRef.current = window.requestAnimationFrame(animate);
          return;
        }

        animationFrameRef.current = 0;
        track.scrollLeft = target;
        track.style.removeProperty("scroll-snap-type");
        setActiveIndex(index);
      };

      animationFrameRef.current = window.requestAnimationFrame(animate);
    },
    [cancelProgrammaticScroll, reduced]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateActiveCard = () => {
      let closestIndex = 0;
      let closestDistance = Number.POSITIVE_INFINITY;

      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const distance = Math.abs(track.scrollLeft - getCardScrollTarget(track, card));
        if (distance >= closestDistance) return;
        closestIndex = index;
        closestDistance = distance;
      });

      setActiveIndex(closestIndex);
    };

    const handleScroll = () => {
      window.clearTimeout(settleTimerRef.current);
      if (animationFrameRef.current) return;
      settleTimerRef.current = window.setTimeout(updateActiveCard, 100);
    };

    updateActiveCard();
    track.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.clearTimeout(settleTimerRef.current);
      track.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => cancelProgrammaticScroll, [cancelProgrammaticScroll]);

  useEffect(() => {
    const updateVisibility = () => setVisibilityPaused(document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!autoPlayActive) return;

    const timer = window.setTimeout(() => {
      goTo(activeIndex === databases.length - 1 ? 0 : activeIndex + 1);
    }, autoPlayDelay);
    return () => window.clearTimeout(timer);
  }, [activeIndex, autoPlayActive, goTo]);

  const handleKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    if (event.currentTarget !== event.target) return;

    const destinations: Partial<Record<string, number>> = {
      ArrowLeft: activeIndex - 1,
      ArrowRight: activeIndex + 1,
      Home: 0,
      End: databases.length - 1
    };
    const destination = destinations[event.key];
    if (destination === undefined) return;

    event.preventDefault();
    goTo(destination);
  };

  const activeDatabase = databases[activeIndex] ?? databases[0];

  return (
    <div
      className="database-carousel"
      role="region"
      aria-roledescription="carrusel"
      aria-label="Carrusel de bases de datos por suscripción"
      data-autoplay={autoPlayActive}
      onPointerEnter={() => setPointerPaused(true)}
      onPointerLeave={() => setPointerPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={(event) => {
        const nextFocus = event.relatedTarget as Node | null;
        if (!event.currentTarget.contains(nextFocus)) setFocusPaused(false);
      }}
    >
      <div className="database-carousel__toolbar">
        <p
          className="database-carousel__status"
          aria-live={autoPlayActive ? "off" : "polite"}
          aria-atomic="true"
        >
          <span className="sr-only">
            Recurso {activeIndex + 1} de {databases.length}:{" "}
          </span>
          <strong translate="no">{activeDatabase.name}</strong>
          <small>{activeDatabase.area}</small>
        </p>

        <a
          className="database-carousel__institutional"
          href={institutionalAccessUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Acceso institucional UAM
          <ExternalLink aria-hidden="true" />
        </a>

        <div className="database-carousel__controls" aria-label="Controles del carrusel">
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Ver base de datos anterior"
          >
            <ArrowLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setManualPaused((paused) => !paused)}
            disabled={Boolean(reduced)}
            aria-label={
              reduced
                ? "Avance automático desactivado por preferencias de movimiento"
                : manualPaused
                  ? "Reanudar avance automático"
                  : "Pausar avance automático"
            }
          >
            {manualPaused || reduced ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            disabled={activeIndex === databases.length - 1}
            aria-label="Ver base de datos siguiente"
          >
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <ol
        ref={trackRef}
        className="database-carousel__track"
        onKeyDown={handleKeyDown}
        onPointerDown={cancelProgrammaticScroll}
        onWheel={cancelProgrammaticScroll}
        aria-label="Bases disponibles. Usa las flechas del teclado para recorrerlas."
        tabIndex={0}
      >
        {databases.map((database, index) => (
          <li
            key={database.name}
            ref={(node) => {
              cardRefs.current[index] = node;
            }}
            className="database-carousel__slide"
            data-active={index === activeIndex}
          >
            <a
              href={database.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${database.name}: abrir sitio oficial en una pestaña nueva`}
            >
              <span className="database-carousel__logo" aria-hidden="true">
                <span
                  className="database-carousel__logo-frame"
                  data-treatment={database.logoTreatment}
                >
                  <Image
                    src={database.logo}
                    alt=""
                    width={database.logoWidth}
                    height={database.logoHeight}
                    sizes="(max-width: 720px) 70vw, 32vw"
                  />
                </span>
              </span>

              <span className="database-carousel__body">
                <span className="database-carousel__meta">
                  <small>{database.area}</small>
                </span>
                <strong translate="no">{database.name}</strong>
                <span className="database-carousel__description">{database.description}</span>
                <span className="database-carousel__action">
                  Abrí el sitio oficial
                  <ExternalLink aria-hidden="true" />
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>

      <div className="database-carousel__index" aria-label="Seleccionar una base de datos">
        {databases.map((database, index) => (
          <button
            key={database.name}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Mostrar ${database.name}`}
            aria-current={index === activeIndex ? "true" : undefined}
          >
            <span aria-hidden="true">
              <span />
            </span>
            <small translate="no">{database.name}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

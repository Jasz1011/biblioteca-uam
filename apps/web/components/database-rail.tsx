"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import type { KeyboardEvent, MouseEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { subscriptionDatabases } from "../lib/official-content";

const AUTOPLAY_INTERVAL_MS = 3500;

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let diff = index - activeIndex;
  if (diff > total / 2) {
    diff -= total;
  } else if (diff < -total / 2) {
    diff += total;
  }
  if (diff <= -3 || diff >= 3) {
    return 3;
  }
  return diff;
}

interface SlideVisualSpec {
  readonly xPercent: string;
  readonly scale: number;
  readonly opacity: number;
  readonly zIndex: number;
}

function getSlideVisualSpec(offset: number): SlideVisualSpec {
  switch (offset) {
    case -2:
      return { xPercent: "-212%", scale: 0.9, opacity: 0.65, zIndex: 2 };
    case -1:
      return { xPercent: "-106%", scale: 0.95, opacity: 0.96, zIndex: 4 };
    case 0:
      return { xPercent: "0%", scale: 1.03, opacity: 1, zIndex: 6 };
    case 1:
      return { xPercent: "106%", scale: 0.95, opacity: 0.96, zIndex: 4 };
    case 2:
      return { xPercent: "212%", scale: 0.9, opacity: 0.65, zIndex: 2 };
    default:
      return { xPercent: "318%", scale: 0.85, opacity: 0, zIndex: 1 };
  }
}

export function DatabaseRail() {
  const databases = subscriptionDatabases;
  const total = databases.length;
  const lastIndex = total - 1;
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [slideState, setSlideState] = useState({ index: 0, prevIndex: 0 });
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isViewportHovered, setIsViewportHovered] = useState(false);

  const activeIndex = slideState.index;
  // El avance automático corre siempre que el usuario no esté interactuando con las tarjetas
  // (cursor encima o dedo apoyado) ni lo haya pausado explícitamente. Con movimiento reducido
  // del sistema se mantiene el cambio, pero sin animación de deslizamiento.
  const autoPlayEnabled = !isPausedByUser && !isViewportHovered;
  const effectiveAutoPlayFlag = !isPausedByUser;

  useEffect(() => {
    if (!autoPlayEnabled || total <= 1) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSlideState((current) => ({
        index: (current.index + 1) % total,
        prevIndex: current.index
      }));
    }, AUTOPLAY_INTERVAL_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeIndex, autoPlayEnabled, total]);

  const goTo = useCallback(
    (index: number) => {
      const normalized = ((index % total) + total) % total;
      setSlideState((current) => ({
        index: normalized,
        prevIndex: current.index
      }));
    },
    [total]
  );

  const goPrevious = useCallback(() => {
    setSlideState((current) => ({
      index: current.index <= 0 ? lastIndex : current.index - 1,
      prevIndex: current.index
    }));
  }, [lastIndex]);

  const goNext = useCallback(() => {
    setSlideState((current) => ({
      index: current.index >= lastIndex ? 0 : current.index + 1,
      prevIndex: current.index
    }));
  }, [lastIndex]);

  const toggleAutoPlay = useCallback(() => {
    setIsPausedByUser((current) => !current);
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrevious();
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(lastIndex);
    }
  };

  const handleCardClick = (
    event: MouseEvent<HTMLAnchorElement>,
    index: number,
    isActive: boolean
  ) => {
    if (!isActive) {
      event.preventDefault();
      goTo(index);
    }
  };

  const activeDatabase = databases[activeIndex] ?? databases[0];
  if (!activeDatabase) {
    return null;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="database-carousel uam-editorial-carousel"
        role="region"
        aria-roledescription="carrusel"
        aria-label="Carrusel de bases de datos por suscripción"
        data-autoplay={effectiveAutoPlayFlag ? "true" : "false"}
      >
        <div className="uam-editorial-carousel__meta-row">
          <div
            className="database-carousel__status uam-editorial-carousel__status"
            aria-live="polite"
          >
            <span className="uam-editorial-carousel__num">
              {String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <strong>{activeDatabase.name}</strong>
          </div>

          <a
            className="uam-editorial-carousel__institutional"
            href="/api/auth/login?returnTo=%2F%23bases-de-datos"
          >
            Acceso institucional
          </a>
        </div>

        <div
          className="uam-editorial-carousel__viewport"
          onPointerEnter={() => setIsViewportHovered(true)}
          onPointerLeave={() => setIsViewportHovered(false)}
        >
          <ol
            className="database-carousel__track uam-editorial-carousel__track"
            aria-label="Catálogo de bases de datos suscritas"
            tabIndex={0}
            onKeyDown={handleKeyDown}
          >
            {databases.map((database, index) => {
              const offset = getCircularOffset(index, activeIndex, total);
              const previousOffset = getCircularOffset(index, slideState.prevIndex, total);
              const isWrapping = Math.abs(offset - previousOffset) > 2;
              const visual = getSlideVisualSpec(offset);
              const isActive = offset === 0;

              return (
                <motion.li
                  key={database.id}
                  className="uam-editorial-carousel__slide"
                  data-active={isActive ? "true" : "false"}
                  data-offset={offset}
                  data-tone={index}
                  initial={false}
                  animate={{
                    x: visual.xPercent,
                    scale: visual.scale,
                    opacity: visual.opacity
                  }}
                  transition={
                    prefersReducedMotion || isWrapping
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 250, damping: 27, mass: 0.9 }
                  }
                  style={{ zIndex: visual.zIndex }}
                >
                  <a
                    href={`/api/access/resources/${database.id}`}
                    className="uam-editorial-carousel__card"
                    aria-label={`${database.name}: autenticar y abrir el sitio oficial`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={(event) => handleCardClick(event, index, isActive)}
                  >
                    <div
                      className="uam-editorial-carousel__cover"
                      data-treatment={database.logoTreatment}
                    >
                      <Image
                        src={database.logo}
                        alt={`Portada de ${database.name}`}
                        width={database.logoWidth}
                        height={database.logoHeight}
                        className="uam-editorial-carousel__cover-img"
                        loading="eager"
                        unoptimized
                      />
                    </div>

                    <div className="uam-editorial-carousel__body">
                      <p className="uam-editorial-carousel__headline">{database.description}</p>

                      <div className="uam-editorial-carousel__footer">
                        <div className="uam-editorial-carousel__label">
                          <span>{database.name}</span>
                          <small>{database.area}</small>
                        </div>

                        <span className="uam-editorial-carousel__arrow" aria-hidden="true">
                          <ArrowRight />
                        </span>
                      </div>
                    </div>
                  </a>
                </motion.li>
              );
            })}
          </ol>
        </div>

        <div className="uam-editorial-carousel__nav">
          <div
            className="uam-editorial-carousel__arrows"
            role="group"
            aria-label="Controles del carrusel"
          >
            <button
              type="button"
              className="uam-editorial-carousel__circle-btn"
              onClick={goPrevious}
              aria-label="Ver base de datos anterior"
            >
              <ArrowLeft aria-hidden="true" />
            </button>

            <button
              type="button"
              className="uam-editorial-carousel__circle-btn uam-editorial-carousel__circle-btn--subtle"
              onClick={toggleAutoPlay}
              aria-label={
                isPausedByUser ? "Reanudar avance automático" : "Pausar avance automático"
              }
              aria-pressed={isPausedByUser}
            >
              {isPausedByUser ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="uam-editorial-carousel__circle-btn"
              onClick={goNext}
              aria-label="Ver base de datos siguiente"
            >
              <ArrowRight aria-hidden="true" />
            </button>
          </div>

          <div
            className="uam-editorial-carousel__dots"
            role="group"
            aria-label="Seleccionar base de datos"
          >
            {databases.map((database, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={database.id}
                  type="button"
                  className="uam-editorial-carousel__dot"
                  onClick={() => goTo(index)}
                  aria-label={`Mostrar ${database.name}`}
                  aria-current={isActive ? "true" : undefined}
                  data-active={isActive ? "true" : "false"}
                >
                  <span className="uam-editorial-carousel__dot-pill" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

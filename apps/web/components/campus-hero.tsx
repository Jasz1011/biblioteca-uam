"use client";

import { useReducedMotion } from "motion/react";
import { type PointerEvent, useRef } from "react";
import { SearchHub } from "@/components/search-hub";

export function CampusHero() {
  const reduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const normX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    event.currentTarget.style.setProperty(
      "--parallax-x",
      Math.max(-1, Math.min(1, normX)).toFixed(3)
    );
    event.currentTarget.style.setProperty(
      "--parallax-y",
      Math.max(-1, Math.min(1, normY)).toFixed(3)
    );
  };

  const resetPointer = () => {
    if (reduced) return;
    heroRef.current?.style.setProperty("--parallax-x", "0");
    heroRef.current?.style.setProperty("--parallax-y", "0");
  };

  return (
    <section
      ref={heroRef}
      className="uam-illustrated-hero"
      aria-labelledby="home-title"
      data-reduced-motion={Boolean(reduced)}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      {/* Cielo luminoso en la paleta turquesa de la ilustración vectorial UAM */}
      <div className="uam-hero-sky" aria-hidden="true">
        <div className="uam-hero-sky__glow" />
        <svg
          className="uam-hero-cloud uam-hero-cloud--left"
          viewBox="0 0 260 74"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18 66H242C250.8 66 256 58.4 252.4 50.6C247.5 40.1 236.2 34 223.5 35.2C215.4 16.8 196.8 4 175 4C151.4 4 131.6 18.9 124.9 39.8C117.8 35.1 109.1 32.5 99.8 32.5C79.2 32.5 62.1 46.2 57.6 64.6L18 66Z"
            fill="currentColor"
          />
        </svg>
        <svg
          className="uam-hero-cloud uam-hero-cloud--center"
          viewBox="0 0 220 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 58H206C213.2 58 217.5 51.2 214.1 44.8C209.8 36.7 200.4 32 190.2 33.1C183.1 17.5 167.3 7 149 7C128.8 7 111.7 19.8 106.1 37.6C99.9 33.9 92.6 31.8 84.8 31.8C67.4 31.8 52.8 42.8 48.2 58H12Z"
            fill="currentColor"
          />
        </svg>
        <svg
          className="uam-hero-cloud uam-hero-cloud--right"
          viewBox="0 0 240 68"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M16 62H224C231.5 62 236 54.8 232.5 48.2C227.8 39.4 217.8 34.4 206.9 35.6C199.3 18.8 182.3 7.5 162.5 7.5C140.8 7.5 122.4 21.3 116.3 40.5C109.7 36.5 101.8 34.2 93.4 34.2C74.7 34.2 59 46.1 54.1 62H16Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Rama superior izquierda vectorial anclada a la esquina superior izquierda */}
      <div className="uam-hero-canopy uam-hero-canopy--left" aria-hidden="true">
        <img
          src="/images/uam-library/02-cesped-y-arboles.svg"
          alt=""
          width={4096}
          height={1368}
          fetchPriority="high"
          decoding="async"
          className="uam-hero-layer__img"
        />
      </div>

      {/* Emblema de bienvenida y buscador traslúcido integrados con el arte del campus */}
      <div className="site-container uam-hero-centerpiece">
        <h1 id="home-title" className="uam-hero-welcome-title">
          <span className="uam-hero-welcome-title__eyebrow">Bienvenido a la</span>
          <span className="uam-hero-welcome-title__main">Biblioteca UAM</span>
          <svg
            className="uam-hero-welcome-title__arc"
            viewBox="0 0 260 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M6 13.5C68 3.2 192 3.2 254 13.5"
              stroke="currentColor"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="sr-only"> — Biblioteca Pablo Antonio Cuadra</span>
        </h1>

        <div className="uam-hero-search-dock">
          <SearchHub />
        </div>
      </div>

      {/* Escenario vectorial SVG a pantalla completa (4096 × 1368): 1. Suelo -> 2. Árboles -> 3. Edificios */}
      <div className="uam-hero-stage-frame">
        <div
          className="uam-hero-canvas"
          role="img"
          aria-label="Ilustración vectorial animada del campus de la Universidad Americana y la Biblioteca Pablo Antonio Cuadra"
        >
          {/* 1. SUELO */}
          <div className="uam-hero-layer uam-hero-layer--suelo">
            <img
              src="/images/uam-library/01-suelo.svg"
              alt=""
              width={4096}
              height={1368}
              fetchPriority="high"
              decoding="async"
              className="uam-hero-layer__img"
            />
          </div>

          {/* 2. ÁRBOLES DEL CAMPUS */}
          <div className="uam-hero-layer uam-hero-layer--arboles-base">
            <img
              src="/images/uam-library/02-cesped-y-arboles.svg"
              alt=""
              width={4096}
              height={1368}
              fetchPriority="high"
              decoding="async"
              className="uam-hero-layer__img"
            />
          </div>

          {/* 3. EDIFICIOS Y MONUMENTO UAM */}
          <div className="uam-hero-layer uam-hero-layer--edificios">
            <img
              src="/images/uam-library/03-edificios-y-monumento.svg"
              alt=""
              width={4096}
              height={1368}
              fetchPriority="high"
              decoding="async"
              className="uam-hero-layer__img"
            />
            <span className="uam-hero-layer__glint" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}

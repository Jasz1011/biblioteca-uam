"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Atom,
  Compass,
  Cpu,
  Globe,
  GraduationCap,
  HardHat,
  HeartPulse,
  LayoutGrid,
  Layers,
  Palette,
  Scale,
  Search,
  Sprout,
  X,
  type LucideIcon
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { discoverySectionLinks, openAccessUrl } from "@/lib/official-content";
import {
  heroShowcaseColumnA,
  heroShowcaseColumnB,
  openAccessAreas,
  openAccessIntro,
  totalOpenAccessResources,
  type OpenAccessArea,
  type OpenAccessIconName,
  type OpenAccessResource
} from "./open-access-data";
import styles from "./open-access.module.css";

const areaIcons: Record<OpenAccessIconName, LucideIcon> = {
  graduation: GraduationCap,
  palette: Palette,
  cpu: Cpu,
  construction: HardHat,
  scale: Scale,
  atom: Atom,
  sprout: Sprout,
  health: HeartPulse,
  compass: Compass
};

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-NI");
}

function areaVars(area: OpenAccessArea): CSSProperties {
  return {
    "--area-accent": area.accent,
    "--area-soft": area.accentSoft,
    "--area-deep": area.accentDeep
  } as CSSProperties;
}

function handleCardPointerMove(event: ReactPointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== "mouse") return;
  const rect = event.currentTarget.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;
  event.currentTarget.style.setProperty("--spot-x", `${x.toFixed(1)}%`);
  event.currentTarget.style.setProperty("--spot-y", `${y.toFixed(1)}%`);
}

function LogoCard({
  resource,
  index,
  reduced
}: {
  resource: OpenAccessResource;
  index: number;
  reduced: boolean;
}) {
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduced
          ? { duration: 0 }
          : {
              duration: 0.28,
              delay: Math.min(index * 0.035, 0.24),
              ease: [0.22, 1, 0.36, 1]
            }
      }
    >
      <a
        href={resource.href}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.logoCard}
        onPointerMove={handleCardPointerMove}
      >
        <div className={styles.logoPlinth}>
          <span className={styles.plinthOrdinal} aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <Image
            src={resource.logo}
            alt={`Logo de ${resource.name}`}
            width={resource.logoWidth}
            height={resource.logoHeight}
            className={styles.logoImg}
            unoptimized
          />
        </div>

        <div className={styles.cardPlaque}>
          <div className={styles.plaqueCopy}>
            <strong className={styles.cardTitle}>{resource.name}</strong>
            <span className={styles.cardHost}>
              <Globe aria-hidden="true" />
              <span>{resource.host}</span>
            </span>
          </div>
          <span className={styles.cardOrb} aria-hidden="true">
            <ArrowUpRight />
          </span>
        </div>

        <span className="sr-only"> — {resource.host} (se abre en una nueva pestaña)</span>
      </a>
    </motion.li>
  );
}

export function OpenAccessAtlas() {
  const reduced = Boolean(useReducedMotion());
  const [selectedId, setSelectedId] = useState<string>(openAccessAreas[0]!.id);
  const [viewMode, setViewMode] = useState<"focused" | "all">("focused");
  const [query, setQuery] = useState("");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onSlash = (event: globalThis.KeyboardEvent) => {
      if (
        event.key === "/" &&
        !(event.target instanceof HTMLInputElement) &&
        !(event.target instanceof HTMLTextAreaElement) &&
        !(event.target instanceof HTMLSelectElement)
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onSlash);
    return () => window.removeEventListener("keydown", onSlash);
  }, []);

  const trimmedQuery = query.trim();
  const normalizedQuery = normalize(trimmedQuery);
  const isFiltering = normalizedQuery.length > 0;

  const selectedIndex = Math.max(
    0,
    openAccessAreas.findIndex((area) => area.id === selectedId)
  );
  const activeArea = openAccessAreas[selectedIndex] ?? openAccessAreas[0]!;
  const ActiveIcon = areaIcons[activeArea.icon];

  const filteredAreas = useMemo(() => {
    if (!isFiltering) return openAccessAreas;

    return openAccessAreas
      .map((area) => {
        const areaMatches = normalize(`${area.title} ${area.shortTitle}`).includes(normalizedQuery);
        if (areaMatches) return area;

        const matchingResources = area.resources.filter((resource) =>
          normalize(`${resource.name} ${resource.host}`).includes(normalizedQuery)
        );
        if (matchingResources.length === 0) return null;

        return {
          ...area,
          resources: matchingResources
        };
      })
      .filter((area): area is OpenAccessArea => area !== null);
  }, [isFiltering, normalizedQuery]);

  const matchingResourceCount = useMemo(
    () => filteredAreas.reduce((sum, area) => sum + area.resources.length, 0),
    [filteredAreas]
  );

  const selectAreaByIndex = (nextIndex: number) => {
    const normalizedIndex = (nextIndex + openAccessAreas.length) % openAccessAreas.length;
    const nextArea = openAccessAreas[normalizedIndex];
    if (!nextArea) return;
    setQuery("");
    setViewMode("focused");
    setSelectedId(nextArea.id);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % openAccessAreas.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + openAccessAreas.length) % openAccessAreas.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = openAccessAreas.length - 1;
    }

    if (nextIndex === undefined) return;
    event.preventDefault();
    selectAreaByIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  const resetFilter = () => {
    setQuery("");
    searchInputRef.current?.focus();
  };

  const showAllLayout = isFiltering || viewMode === "all";

  return (
    <div className={styles.page} style={areaVars(activeArea)}>
      {/* 1. Pabellón luminoso con vitrina cinética de logos reales */}
      <header className={styles.hero}>
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className={`site-container ${styles.heroInner}`}>
          <nav className={styles.breadcrumb} aria-label="Migas de pan">
            <Link href="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Bases de datos en acceso abierto</span>
          </nav>

          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <span className={styles.eyebrowDot} aria-hidden="true" />
                Área del Conocimiento
              </p>
              <h1>Bases de datos en acceso abierto</h1>
              <p className={styles.intro}>{openAccessIntro}</p>

              <div className={styles.heroSearchWrap}>
                <label className="sr-only" htmlFor="open-access-filter">
                  Filtrar bases de datos en acceso abierto por nombre, dominio o área
                </label>
                <div className={styles.heroSearch}>
                  <Search className={styles.searchIcon} aria-hidden="true" />
                  <input
                    ref={searchInputRef}
                    id="open-access-filter"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Buscar entre las 41 bases o 9 áreas (ej. SciELO, arXiv, salud)…"
                    autoComplete="off"
                  />
                  {query ? (
                    <button
                      type="button"
                      className={styles.clearButton}
                      onClick={resetFilter}
                      aria-label="Limpiar búsqueda"
                    >
                      <X aria-hidden="true" />
                    </button>
                  ) : (
                    <kbd className={styles.slashHint} aria-hidden="true">
                      /
                    </kbd>
                  )}
                </div>

                <dl className={styles.heroStats} aria-label="Resumen del directorio">
                  <div>
                    <dd>{String(openAccessAreas.length).padStart(2, "0")}</dd>
                    <dt>áreas</dt>
                  </div>
                  <span className={styles.statDivider} aria-hidden="true" />
                  <div>
                    <dd>{totalOpenAccessResources}</dd>
                    <dt>bases reales</dt>
                  </div>
                  <span className={styles.statDivider} aria-hidden="true" />
                  <div>
                    <dd>100 %</dd>
                    <dt>acceso abierto</dt>
                  </div>
                </dl>
              </div>
            </div>

            {/* Vitrina vertical de logos reales flotando en doble carril */}
            <div className={styles.logoWall} aria-hidden="true">
              <div className={`${styles.wallColumn} ${styles.wallColumnUp}`}>
                <div className={styles.wallTrack}>
                  {[...heroShowcaseColumnA, ...heroShowcaseColumnA].map((item, idx) => (
                    <div key={`a-${item.id}-${idx}`} className={styles.wallTile}>
                      <Image
                        src={item.logo}
                        alt=""
                        width={item.logoWidth}
                        height={item.logoHeight}
                        unoptimized
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${styles.wallColumn} ${styles.wallColumnDown}`}>
                <div className={styles.wallTrack}>
                  {[...heroShowcaseColumnB, ...heroShowcaseColumnB].map((item, idx) => (
                    <div key={`b-${item.id}-${idx}`} className={styles.wallTile}>
                      <Image
                        src={item.logo}
                        alt=""
                        width={item.logoWidth}
                        height={item.logoHeight}
                        unoptimized
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Mosaico interactivo de las 9 Áreas del Conocimiento con vista previa de sus logos */}
      <section className={`site-container ${styles.explorer}`} aria-labelledby="areas-heading">
        <div className={styles.deckShell}>
          <div className={styles.deckBar}>
            <div className={styles.deckHeading}>
              <h2 id="areas-heading">Área del Conocimiento</h2>
              <p className={styles.status} aria-live="polite">
                {isFiltering
                  ? `${matchingResourceCount} ${matchingResourceCount === 1 ? "recurso encontrado" : "recursos encontrados"} para «${trimmedQuery}»`
                  : viewMode === "all"
                    ? `Mostrando las ${openAccessAreas.length} áreas y sus ${totalOpenAccessResources} bases de datos`
                    : `${activeArea.title} · ${activeArea.resources.length} ${activeArea.resources.length === 1 ? "recurso disponible" : "recursos disponibles"}`}
              </p>
            </div>

            <div className={styles.modeSwitch} role="group" aria-label="Modo de visualización">
              <button
                type="button"
                aria-pressed={!showAllLayout}
                onClick={() => {
                  setQuery("");
                  setViewMode("focused");
                }}
              >
                <Layers aria-hidden="true" />
                <span>Explorar por área</span>
              </button>
              <button
                type="button"
                aria-pressed={showAllLayout}
                onClick={() => setViewMode("all")}
              >
                <LayoutGrid aria-hidden="true" />
                <span>Ver todas ({totalOpenAccessResources})</span>
              </button>
            </div>
          </div>

          {!isFiltering ? (
            <div
              className={styles.disciplineDeck}
              role="tablist"
              aria-label="Seleccionar área del conocimiento"
            >
              {openAccessAreas.map((area, index) => {
                const Icon = areaIcons[area.icon];
                const isSelected = !showAllLayout && area.id === activeArea.id;
                const previewLogos = area.resources.slice(0, 3);

                return (
                  <button
                    key={area.id}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    id={`area-tab-${area.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`area-panel-${area.id}`}
                    tabIndex={isSelected || (showAllLayout && index === 0) ? 0 : -1}
                    className={styles.disciplineCard}
                    style={areaVars(area)}
                    onClick={() => {
                      setViewMode("focused");
                      setSelectedId(area.id);
                    }}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="activeDisciplineRing"
                        className={styles.activeRing}
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 360, damping: 30 }
                        }
                        aria-hidden="true"
                      />
                    ) : null}

                    <div className={styles.disciplineTop}>
                      <span className={styles.disciplineIcon} aria-hidden="true">
                        <Icon />
                      </span>
                      <span className={styles.disciplineBadge}>
                        {String(area.resources.length).padStart(2, "0")}
                      </span>
                    </div>

                    <strong className={styles.disciplineTitle}>{area.title}</strong>

                    <div className={styles.previewStrip} aria-hidden="true">
                      {previewLogos.map((item) => (
                        <span key={item.id} className={styles.previewChip}>
                          <Image
                            src={item.logo}
                            alt=""
                            width={item.logoWidth}
                            height={item.logoHeight}
                            unoptimized
                          />
                        </span>
                      ))}
                      {area.resources.length > 3 ? (
                        <span className={styles.previewMore}>+{area.resources.length - 3}</span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* 3. Galería principal con los logos reales */}
        <div ref={stageRef} className={styles.galleryWrap}>
          {!showAllLayout ? (
            <div
              id={`area-panel-${activeArea.id}`}
              role="tabpanel"
              aria-labelledby={`area-tab-${activeArea.id}`}
              className={styles.stageContainer}
              style={areaVars(activeArea)}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeArea.id}
                  className={styles.stage}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <header className={styles.stageBanner}>
                    <span className={styles.stageWatermark} aria-hidden="true">
                      {String(selectedIndex + 1).padStart(2, "0")}
                    </span>

                    <div className={styles.stageBannerLeft}>
                      <span className={styles.stageIcon} aria-hidden="true">
                        <ActiveIcon />
                      </span>
                      <div className={styles.stageBannerCopy}>
                        <span className={styles.stageKicker}>
                          Área {String(selectedIndex + 1).padStart(2, "0")} de{" "}
                          {String(openAccessAreas.length).padStart(2, "0")} ·{" "}
                          {activeArea.resources.length}{" "}
                          {activeArea.resources.length === 1 ? "base de datos" : "bases de datos"}
                        </span>
                        <h3>{activeArea.title}</h3>
                      </div>
                    </div>

                    <div className={styles.roomStepper} role="group" aria-label="Cambiar de área">
                      <button
                        type="button"
                        onClick={() => selectAreaByIndex(selectedIndex - 1)}
                        aria-label="Área anterior"
                      >
                        <ArrowLeft aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => selectAreaByIndex(selectedIndex + 1)}
                        aria-label="Área siguiente"
                      >
                        <ArrowRight aria-hidden="true" />
                      </button>
                    </div>
                  </header>

                  <ul className={styles.logoGrid} aria-label={`Bases de datos de ${activeArea.title}`}>
                    {activeArea.resources.map((resource, index) => (
                      <LogoCard
                        key={resource.id}
                        resource={resource}
                        index={index}
                        reduced={reduced}
                      />
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          ) : filteredAreas.length === 0 ? (
            <div className={styles.emptyState}>
              <Search aria-hidden="true" />
              <div>
                <h3>Sin coincidencias para «{trimmedQuery}»</h3>
                <p>Probá con el nombre de otra base, un dominio o un área del conocimiento.</p>
              </div>
              <button type="button" className={styles.resetButton} onClick={resetFilter}>
                Mostrar todas las bases
              </button>
            </div>
          ) : (
            <div className={styles.allAreas}>
              {filteredAreas.map((area) => {
                const Icon = areaIcons[area.icon];
                const originalIndex = openAccessAreas.findIndex((c) => c.id === area.id);

                return (
                  <section
                    key={area.id}
                    className={styles.stage}
                    style={areaVars(area)}
                    aria-labelledby={`block-${area.id}`}
                  >
                    <header className={styles.stageBanner}>
                      <span className={styles.stageWatermark} aria-hidden="true">
                        {String(originalIndex + 1).padStart(2, "0")}
                      </span>
                      <div className={styles.stageBannerLeft}>
                        <span className={styles.stageIcon} aria-hidden="true">
                          <Icon />
                        </span>
                        <div className={styles.stageBannerCopy}>
                          <span className={styles.stageKicker}>
                            Área {String(originalIndex + 1).padStart(2, "0")} ·{" "}
                            {area.resources.length}{" "}
                            {area.resources.length === 1 ? "base de datos" : "bases de datos"}
                          </span>
                          <h3 id={`block-${area.id}`}>{area.title}</h3>
                        </div>
                      </div>
                    </header>

                    <ul className={styles.logoGrid} aria-label={`Bases de datos de ${area.title}`}>
                      {area.resources.map((resource, index) => (
                        <LogoCard
                          key={resource.id}
                          resource={resource}
                          index={index}
                          reduced={reduced}
                        />
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Navegación inferior limpia */}
        <footer className={styles.bottomBar}>
          <nav className={styles.relatedLinks} aria-label="Otras secciones de descubrimiento">
            {discoverySectionLinks
              .filter((link) => link.href !== "/busqueda")
              .map((link) => (
                <Link key={link.href} href={link.href}>
                  <span>{link.label}</span>
                  <ArrowRight aria-hidden="true" />
                </Link>
              ))}
          </nav>

          <a
            className={styles.sourceRef}
            href={openAccessUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Ver directorio original en Biblioteca UAM</span>
            <ArrowUpRight aria-hidden="true" />
            <span className="sr-only"> (se abre en una nueva pestaña)</span>
          </a>
        </footer>
      </section>
    </div>
  );
}

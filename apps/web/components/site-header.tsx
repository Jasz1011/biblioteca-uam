"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  FileCheck2,
  FolderOpen,
  Globe,
  Landmark,
  LogIn,
  Menu,
  Newspaper,
  Search,
  UserRound,
  X,
  type LucideIcon
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type FocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState
} from "react";
import { AppHeader } from "@biblioteca-uam/ui";
import { catalogUrl, journalsUrl, repositoryUrl } from "@/lib/official-content";

type NavSubItem = {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  external?: boolean;
  protectedAccess?: boolean;
};

type NavEntry =
  | {
      kind: "group";
      id: string;
      label: string;
      eyebrow: string;
      items: readonly NavSubItem[];
    }
  | {
      kind: "link";
      label: string;
      href: string;
      external?: boolean;
      externalHost?: string;
      protectedAccess?: boolean;
    };

const navigationEntries: readonly NavEntry[] = [
  {
    kind: "group",
    id: "nosotros",
    label: "Nosotros",
    eyebrow: "Biblioteca Pablo Antonio Cuadra",
    items: [
      {
        label: "Modelo y reglamento",
        description: "Documentos institucionales con vista previa",
        href: "/modelo-y-reglamento",
        icon: FileCheck2
      },
      {
        label: "Nosotros",
        description: "Misión, visión y equipo de Biblioteca",
        href: "/biblioteca",
        icon: Landmark
      }
    ]
  },
  {
    kind: "group",
    id: "busqueda",
    label: "Búsqueda",
    eyebrow: "Recursos y colecciones",
    items: [
      {
        label: "Bases de datos en acceso abierto",
        description: "Directorio por área de conocimiento",
        href: "/busqueda",
        icon: Globe
      },
      {
        label: "Revistas UAM",
        description: "portalderevistas.uam.edu.ni",
        href: journalsUrl,
        icon: Newspaper,
        external: true
      },
      {
        label: "BiblioUAM",
        description: "Catálogo de tesis y colecciones digitales",
        href: "/bibliouam",
        icon: FolderOpen
      }
    ]
  },
  {
    kind: "link",
    label: "Boletines y estadísticas",
    href: "/boletines-y-estadisticas"
  },
  {
    kind: "link",
    label: "Repositorio institucional",
    href: repositoryUrl,
    external: true,
    externalHost: "acervo.uam.edu.ni"
  },
  {
    kind: "link",
    label: "Catálogo bibliográfico",
    href: catalogUrl,
    external: true,
    externalHost: "biblioteca.uam.edu.ni:8000"
  }
];

function isCurrent(pathname: string, href: string): boolean {
  if (href.startsWith("http") || href.startsWith("/api/")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function groupContainsPath(entry: Extract<NavEntry, { kind: "group" }>, pathname: string): boolean {
  return entry.items.some((item) => isCurrent(pathname, item.href));
}

export function SiteHeader() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [session, setSession] = useState<{ name: string } | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const closeTimer = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(() => {
    setOpenGroup(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) {
        window.clearTimeout(closeTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const refreshSession = () => {
      void fetch("/api/auth/session", {
        cache: "no-store",
        credentials: "same-origin",
        signal: controller.signal
      })
        .then(async (response) => {
          if (!response.ok) return null;
          const body = (await response.json()) as {
            authenticated?: boolean;
            user?: { name?: string };
          };
          return body.authenticated && body.user?.name ? { name: body.user.name } : null;
        })
        .then((currentSession) => setSession(currentSession))
        .catch((error: unknown) => {
          if (!(error instanceof DOMException && error.name === "AbortError")) setSession(null);
        });
    };
    refreshSession();
    const timer = window.setInterval(() => {
      if (!document.hidden) refreshSession();
    }, 60000);
    const onFocus = () => refreshSession();
    window.addEventListener("focus", onFocus);

    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen]);

  useEffect(() => {
    if (!openGroup) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenGroup(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const current = openGroup;
        setOpenGroup(null);
        triggerRefs.current[current]?.focus();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openGroup]);

  const handleGroupPointerEnter = (id: string, event: ReactPointerEvent<HTMLLIElement>) => {
    if (event.pointerType !== "mouse") return;
    clearCloseTimer();
    setOpenGroup(id);
  };

  const handleGroupPointerLeave = (id: string, event: ReactPointerEvent<HTMLLIElement>) => {
    if (event.pointerType !== "mouse") return;
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => {
      setOpenGroup((current) => (current === id ? null : current));
    }, 150);
  };

  const handleGroupBlur = (id: string, event: FocusEvent<HTMLLIElement>) => {
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !event.currentTarget.contains(nextTarget)) {
      setOpenGroup((current) => (current === id ? null : current));
    }
  };

  const handleTriggerKeyDown = (id: string, event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      clearCloseTimer();
      setOpenGroup(id);
      requestAnimationFrame(() => {
        const firstLink = panelRefs.current[id]?.querySelector<HTMLAnchorElement>("a");
        firstLink?.focus();
      });
    } else if (event.key === "Escape" && openGroup === id) {
      event.preventDefault();
      setOpenGroup(null);
    }
  };

  const handlePanelKeyDown = (id: string, event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== "ArrowDown" &&
      event.key !== "ArrowUp" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }
    const links = Array.from(panelRefs.current[id]?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    if (!links.length) return;
    const currentIndex = links.indexOf(document.activeElement as HTMLAnchorElement);
    let nextIndex = 0;
    if (event.key === "ArrowDown") {
      nextIndex = currentIndex >= 0 ? (currentIndex + 1) % links.length : 0;
    } else if (event.key === "ArrowUp") {
      nextIndex =
        currentIndex >= 0 ? (currentIndex - 1 + links.length) % links.length : links.length - 1;
    } else if (event.key === "End") {
      nextIndex = links.length - 1;
    }
    event.preventDefault();
    links[nextIndex]?.focus();
  };

  const toggleMobileMenu = () => {
    setMobileOpen((current) => {
      const next = !current;
      if (next) {
        const activeGroup = navigationEntries.find(
          (entry): entry is Extract<NavEntry, { kind: "group" }> =>
            entry.kind === "group" && groupContainsPath(entry, pathname)
        );
        setMobileExpanded(activeGroup?.id ?? "nosotros");
      }
      return next;
    });
  };

  return (
    <div className="site-header-shell">
      <AppHeader
        brand={
          <Link className="brand" href="/" aria-label="Biblioteca UAM, inicio">
            <Image
              src="/images/uam-library/biblioteca-uam-logo.png"
              alt="Biblioteca Pablo Antonio Cuadra, UAM"
              width={300}
              height={112}
              priority
            />
          </Link>
        }
        navigation={
          <nav ref={navRef} className="desktop-nav" aria-label="Navegación principal">
            <ul className="desktop-nav__list">
              {navigationEntries.map((entry) => {
                if (entry.kind === "link") {
                  if (entry.external) {
                    return (
                      <li key={entry.href} className="desktop-nav__item">
                        <a
                          className="desktop-nav__link desktop-nav__link--external"
                          href={entry.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={
                            entry.externalHost
                              ? `${entry.label} UAM (${entry.externalHost})`
                              : undefined
                          }
                        >
                          <span>{entry.label}</span>
                          <ArrowUpRight className="desktop-nav__ext" aria-hidden="true" />
                          <span className="sr-only">
                            {entry.externalHost
                              ? ` — ${entry.externalHost} (se abre en una nueva pestaña)`
                              : " (se abre en una nueva pestaña)"}
                          </span>
                        </a>
                      </li>
                    );
                  }

                  if (entry.protectedAccess) {
                    return (
                      <li key={entry.href} className="desktop-nav__item">
                        <a
                          className="desktop-nav__link"
                          href={entry.href}
                          title="Acervo UAM — acceso institucional"
                        >
                          <span>{entry.label}</span>
                          <span className="sr-only">
                            {" "}
                            institucional Acervo UAM (requiere acceso institucional)
                          </span>
                        </a>
                      </li>
                    );
                  }

                  return (
                    <li key={entry.href} className="desktop-nav__item">
                      <Link
                        className="desktop-nav__link"
                        href={entry.href}
                        aria-current={isCurrent(pathname, entry.href) ? "page" : undefined}
                      >
                        {entry.label}
                      </Link>
                    </li>
                  );
                }

                const isOpen = openGroup === entry.id;
                const hasActiveChild = groupContainsPath(entry, pathname);
                const panelId = `nav-panel-${entry.id}`;

                return (
                  <li
                    key={entry.id}
                    className="desktop-nav__item desktop-nav__item--group"
                    onPointerEnter={(event) => handleGroupPointerEnter(entry.id, event)}
                    onPointerLeave={(event) => handleGroupPointerLeave(entry.id, event)}
                    onBlur={(event) => handleGroupBlur(entry.id, event)}
                  >
                    <button
                      ref={(node) => {
                        triggerRefs.current[entry.id] = node;
                      }}
                      type="button"
                      className="desktop-nav__trigger"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      data-active={hasActiveChild ? "true" : undefined}
                      onClick={() => {
                        clearCloseTimer();
                        setOpenGroup((current) => (current === entry.id ? null : entry.id));
                      }}
                      onKeyDown={(event) => handleTriggerKeyDown(entry.id, event)}
                    >
                      <span>{entry.label}</span>
                      <ChevronDown className="desktop-nav__chevron" aria-hidden="true" />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          ref={(node) => {
                            panelRefs.current[entry.id] = node;
                          }}
                          id={panelId}
                          className="nav-dropdown"
                          data-align={entry.id === "repositorio" ? "end" : "start"}
                          onKeyDown={(event) => handlePanelKeyDown(entry.id, event)}
                          initial={{
                            opacity: 0,
                            transform: reduced ? "none" : "translate3d(0, -6px, 0)"
                          }}
                          animate={{ opacity: 1, transform: "translate3d(0, 0, 0)" }}
                          exit={{
                            opacity: 0,
                            transform: reduced ? "none" : "translate3d(0, -6px, 0)"
                          }}
                          transition={{
                            duration: reduced ? 0.08 : 0.18,
                            ease: [0.23, 1, 0.32, 1]
                          }}
                        >
                          <p className="nav-dropdown__eyebrow">{entry.eyebrow}</p>
                          <ul className="nav-dropdown__list">
                            {entry.items.map((item) => {
                              const Icon = item.icon;
                              const active = isCurrent(pathname, item.href);
                              const itemBody = (
                                <>
                                  <span className="nav-dropdown__icon" aria-hidden="true">
                                    <Icon />
                                  </span>
                                  <span className="nav-dropdown__copy">
                                    <strong>{item.label}</strong>
                                    <small>{item.description}</small>
                                  </span>
                                  <span className="nav-dropdown__arrow" aria-hidden="true">
                                    {item.external ? <ArrowUpRight /> : <ArrowRight />}
                                  </span>
                                </>
                              );

                              return (
                                <li key={item.href}>
                                  {item.external ? (
                                    <a
                                      className="nav-dropdown__item"
                                      href={item.href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => setOpenGroup(null)}
                                    >
                                      {itemBody}
                                      <span className="sr-only">
                                        {" "}
                                        (se abre en una nueva pestaña)
                                      </span>
                                    </a>
                                  ) : item.protectedAccess ? (
                                    <a
                                      className="nav-dropdown__item"
                                      href={item.href}
                                      onClick={() => setOpenGroup(null)}
                                    >
                                      {itemBody}
                                    </a>
                                  ) : (
                                    <Link
                                      className="nav-dropdown__item"
                                      href={item.href}
                                      aria-current={active ? "page" : undefined}
                                      onClick={() => setOpenGroup(null)}
                                    >
                                      {itemBody}
                                    </Link>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </nav>
        }
        actions={
          <div className="header-actions">
            <Link className="icon-link" href="/buscar" aria-label="Buscar en el portal">
              <Search size={20} aria-hidden="true" />
            </Link>
            {session ? (
              <Link
                className="login-link login-link--authenticated"
                href="/perfil"
                aria-label={`${session.name}. Mi perfil`}
              >
                <UserRound size={17} aria-hidden="true" />
                <span>{session.name}</span>
              </Link>
            ) : (
              <a
                className="login-link"
                href={`/api/auth/login?returnTo=${encodeURIComponent(pathname || "/")}`}
              >
                <LogIn size={17} aria-hidden="true" /> <span>Acceso institucional</span>
              </a>
            )}
            <button
              ref={menuButton}
              className="menu-button"
              type="button"
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              onClick={toggleMobileMenu}
            >
              {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        }
      />
      <AnimatePresence initial={false}>
        {mobileOpen ? (
          <motion.nav
            id="mobile-navigation"
            className="mobile-menu"
            aria-label="Navegación principal móvil"
            initial={{ opacity: 0, transform: reduced ? "none" : "translate3d(0, -8px, 0)" }}
            animate={{ opacity: 1, transform: "translate3d(0, 0, 0)" }}
            exit={{ opacity: 0, transform: reduced ? "none" : "translate3d(0, -8px, 0)" }}
            transition={{
              duration: reduced ? 0.12 : 0.22,
              ease: [0.32, 0.72, 0, 1]
            }}
          >
            <div className="site-container mobile-menu__inner">
              {navigationEntries.map((entry) => {
                if (entry.kind === "link") {
                  if (entry.external) {
                    return (
                      <a
                        key={entry.href}
                        className="mobile-menu__direct"
                        href={entry.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setMobileOpen(false)}
                      >
                        <span>
                          {entry.label}
                          {entry.externalHost ? (
                            <small className="mobile-menu__host">{entry.externalHost}</small>
                          ) : null}
                        </span>
                        <ArrowUpRight className="mobile-menu__arrow" aria-hidden="true" />
                      </a>
                    );
                  }

                  if (entry.protectedAccess) {
                    return (
                      <a
                        key={entry.href}
                        className="mobile-menu__direct"
                        href={entry.href}
                        onClick={() => setMobileOpen(false)}
                      >
                        <span>
                          {entry.label} institucional
                          <small className="mobile-menu__host">
                            Acervo UAM · acceso con sesión
                          </small>
                        </span>
                      </a>
                    );
                  }

                  return (
                    <Link
                      key={entry.href}
                      className="mobile-menu__direct"
                      href={entry.href}
                      aria-current={isCurrent(pathname, entry.href) ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                    >
                      <span>{entry.label}</span>
                    </Link>
                  );
                }

                const expanded = mobileExpanded === entry.id;
                const activeGroup = groupContainsPath(entry, pathname);
                const mobilePanelId = `mobile-group-${entry.id}`;

                return (
                  <div key={entry.id} className="mobile-menu__group">
                    <button
                      type="button"
                      className="mobile-menu__group-toggle"
                      aria-expanded={expanded}
                      aria-controls={mobilePanelId}
                      data-active={activeGroup ? "true" : undefined}
                      onClick={() =>
                        setMobileExpanded((current) => (current === entry.id ? null : entry.id))
                      }
                    >
                      <span>{entry.label}</span>
                      <ChevronDown className="mobile-menu__chevron" aria-hidden="true" />
                    </button>
                    {expanded ? (
                      <ul id={mobilePanelId} className="mobile-menu__sublist">
                        {entry.items.map((item) => {
                          const Icon = item.icon;
                          const active = isCurrent(pathname, item.href);
                          const subContent = (
                            <>
                              <span className="mobile-menu__subicon" aria-hidden="true">
                                <Icon />
                              </span>
                              <span className="mobile-menu__subcopy">
                                <strong>{item.label}</strong>
                                <small>{item.description}</small>
                              </span>
                              {item.external ? (
                                <ArrowUpRight className="mobile-menu__arrow" aria-hidden="true" />
                              ) : null}
                            </>
                          );

                          return (
                            <li key={item.href}>
                              {item.external ? (
                                <a
                                  className="mobile-menu__sublink"
                                  href={item.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setMobileOpen(false)}
                                >
                                  {subContent}
                                  <span className="sr-only"> (se abre en una nueva pestaña)</span>
                                </a>
                              ) : item.protectedAccess ? (
                                <a
                                  className="mobile-menu__sublink"
                                  href={item.href}
                                  onClick={() => setMobileOpen(false)}
                                >
                                  {subContent}
                                </a>
                              ) : (
                                <Link
                                  className="mobile-menu__sublink"
                                  href={item.href}
                                  aria-current={active ? "page" : undefined}
                                  onClick={() => setMobileOpen(false)}
                                >
                                  {subContent}
                                </Link>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </div>
                );
              })}

              <div className="mobile-menu__footer">
                <Link
                  className="mobile-menu__direct"
                  href="/buscar"
                  aria-current={isCurrent(pathname, "/buscar") ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                >
                  <span>Buscar en el portal</span>
                </Link>
                {session ? (
                  <Link
                    className="mobile-menu__direct mobile-menu__login"
                    href="/perfil"
                    onClick={() => setMobileOpen(false)}
                  >
                    <span>Mi perfil · {session.name}</span>
                  </Link>
                ) : (
                  <a
                    className="mobile-menu__direct mobile-menu__login"
                    href={`/api/auth/login?returnTo=${encodeURIComponent(pathname || "/")}`}
                  >
                    <span>Acceso institucional</span>
                  </a>
                )}
              </div>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

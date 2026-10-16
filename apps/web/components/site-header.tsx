"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, LogOut, Menu, Search, UserRound, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@biblioteca-uam/ui";

const navigation = [
  ["Biblioteca", "/biblioteca"],
  ["Servicios", "/servicios"],
  ["Recursos", "/recursos"],
  ["Tesis", "/tesis"],
  ["Noticias", "/noticias"],
  ["Eventos", "/eventos"]
] as const;

function isCurrent(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<{ name: string } | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/session", {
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

    return () => controller.abort();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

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
          <nav className="desktop-nav" aria-label="Navegación principal">
            {navigation.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent(pathname, href) ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
        }
        actions={
          <div className="header-actions">
            <Link className="icon-link" href="/buscar" aria-label="Buscar en el portal">
              <Search size={20} aria-hidden="true" />
            </Link>
            {session ? (
              <a
                className="login-link login-link--authenticated"
                href="/api/auth/logout"
                aria-label={`${session.name}. Cerrar sesión`}
              >
                <UserRound size={17} aria-hidden="true" />
                <span>{session.name}</span>
                <LogOut className="login-link__logout" size={15} aria-hidden="true" />
              </a>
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
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpen((current) => !current)}
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        }
      />
      <AnimatePresence initial={false}>
        {open ? (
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
              {navigation.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={isCurrent(pathname, href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              ))}
              <Link href="/buscar" onClick={() => setOpen(false)}>
                Buscar
              </Link>
              <Link href="/contacto" onClick={() => setOpen(false)}>
                Contacto
              </Link>
              {session ? (
                <a className="mobile-menu__login" href="/api/auth/logout">
                  Cerrar sesión · {session.name}
                </a>
              ) : (
                <a
                  className="mobile-menu__login"
                  href={`/api/auth/login?returnTo=${encodeURIComponent(pathname || "/")}`}
                >
                  Acceso institucional
                </a>
              )}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

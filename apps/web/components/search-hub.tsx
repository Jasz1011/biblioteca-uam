"use client";

import { ArrowRight, BookOpenText, Database, Search, University } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const scopes = [
  {
    id: "portal",
    label: "Todo el portal",
    detail: "Servicios y recursos",
    action: "/buscar",
    placeholder: "Título, autor, tema o recurso",
    icon: Search
  },
  {
    id: "tesis",
    label: "Tesis UAM",
    detail: "Repositorio académico",
    action: "/tesis",
    placeholder: "Tema, título o facultad",
    icon: University
  },
  {
    id: "recursos",
    label: "Recursos digitales",
    detail: "Bases de datos y revistas",
    action: "/buscar",
    placeholder: "Base de datos, revista o colección",
    icon: Database
  }
] as const;

export function SearchHub() {
  const [active, setActive] = useState<(typeof scopes)[number]>(scopes[0]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (
        event.key === "/" &&
        !(event.target instanceof HTMLInputElement) &&
        !(event.target instanceof HTMLTextAreaElement) &&
        !(event.target instanceof HTMLSelectElement)
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <section className="search-hub" aria-labelledby="home-search-title">
      <div className="search-hub__heading">
        <div>
          <BookOpenText aria-hidden="true" />
          <h2 id="home-search-title">Buscar en la Biblioteca</h2>
        </div>
        <span className="search-hub__shortcut" aria-hidden="true">
          Presioná <kbd>/</kbd>
        </span>
      </div>

      <form className="search-hub__form" action={active.action}>
        <label className="sr-only" htmlFor="home-search">
          Buscar en {active.label}
        </label>
        <div className="search-hub__input-row">
          <Search aria-hidden="true" />
          <input
            ref={inputRef}
            id="home-search"
            name="q"
            type="search"
            placeholder={active.placeholder}
            minLength={2}
            autoComplete="off"
            required
          />
          <button type="submit">
            <span>Buscar</span>
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </form>

      <div className="search-hub__scopes" role="group" aria-label="Buscar en">
        {scopes.map((scope) => {
          const Icon = scope.icon;
          return (
            <button
              key={scope.id}
              type="button"
              aria-pressed={active.id === scope.id}
              onClick={() => setActive(scope)}
            >
              <Icon aria-hidden="true" />
              <span>
                <strong>{scope.label}</strong>
                <small>{scope.detail}</small>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

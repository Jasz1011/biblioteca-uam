"use client";

import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const scopes = [
  {
    id: "portal",
    label: "Todo",
    srSuffix: " el portal",
    action: "/buscar",
    placeholder: "Buscar libros, artículos, tesis, revistas y más..."
  },
  {
    id: "catalogo",
    label: "Catálogo",
    srSuffix: " bibliográfico",
    action: "/buscar",
    placeholder: "Título, autor, materia o ISBN en el catálogo..."
  },
  {
    id: "servicios",
    label: "Servicios",
    srSuffix: " de biblioteca",
    action: "/buscar",
    placeholder: "Asesoría bibliográfica, taller o reserva de sala..."
  },
  {
    id: "recursos",
    label: "Recursos digitales",
    srSuffix: "",
    action: "/buscar",
    placeholder: "Base de datos, revista o colección"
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
    <section className="search-hub search-hub--skyglass" aria-labelledby="home-search-title">
      <h2 id="home-search-title" className="sr-only">
        Buscador general de la Biblioteca UAM
      </h2>

      <div className="search-hub__scopes" role="group" aria-label="Buscar en">
        {scopes.map((scope) => (
          <button
            key={scope.id}
            type="button"
            aria-pressed={active.id === scope.id}
            onClick={() => setActive(scope)}
          >
            <strong>
              {scope.label}
              {scope.srSuffix ? <span className="sr-only">{scope.srSuffix}</span> : null}
            </strong>
          </button>
        ))}
      </div>

      <div className="search-hub__console">
        <form className="search-hub__form" action={active.action}>
          <label className="sr-only" htmlFor="home-search">
            Buscar en {active.label}
          </label>
          <div className="search-hub__input-row">
            <span className="search-hub__field">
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
            </span>
            <button type="submit">Buscar</button>
          </div>
        </form>
      </div>
    </section>
  );
}

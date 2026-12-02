"use client";

import { Search } from "lucide-react";
import { useEffect, useRef } from "react";

export function SearchHub() {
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
        Buscar en el portal
      </h2>

      <div className="search-hub__console">
        <form className="search-hub__form" action="/buscar" role="search">
          <label className="sr-only" htmlFor="home-search">
            Buscar en el portal
          </label>
          <div className="search-hub__input-row">
            <span className="search-hub__field">
              <Search aria-hidden="true" />
              <input
                ref={inputRef}
                id="home-search"
                name="q"
                type="search"
                placeholder="Buscar en el portal"
                minLength={2}
                maxLength={120}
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

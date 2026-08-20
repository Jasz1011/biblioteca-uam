"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useRef } from "react";

const databases = [
  { name: "Vlex", area: "Derecho" },
  { name: "DIGITALIA", area: "Libros y revistas" },
  { name: "eLibro", area: "Biblioteca digital" },
  { name: "EBSCOhost", area: "Investigación académica" },
  { name: "eBooks 7/24", area: "Libros electrónicos" },
  { name: "Access Medicina", area: "Ciencias de la salud" }
] as const;

export function DatabaseRail() {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.72, 280),
      behavior: reduced ? "auto" : "smooth"
    });
  };

  return (
    <div className="database-rail">
      <div className="database-rail__controls">
        <button type="button" onClick={() => move(-1)} aria-label="Ver recursos anteriores">
          <ArrowLeft aria-hidden="true" />
        </button>
        <button type="button" onClick={() => move(1)} aria-label="Ver recursos siguientes">
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
      <div
        ref={trackRef}
        className="database-rail__track"
        role="region"
        aria-label="Bases de datos disponibles"
        tabIndex={0}
      >
        {databases.map((database, index) => (
          <Link key={database.name} href="/recursos">
            <span className="database-rail__number">{String(index + 1).padStart(2, "0")}</span>
            <span className="database-rail__monogram" aria-hidden="true">
              {database.name.slice(0, 2)}
            </span>
            <span className="database-rail__copy">
              <small>{database.area}</small>
              <strong>{database.name}</strong>
            </span>
            <ExternalLink aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
}

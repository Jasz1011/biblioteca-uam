"use client";

import Image from "next/image";
import Link from "next/link";
import { BookPlus, CalendarClock, DoorOpen, Headphones, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type KeyboardEvent, useRef, useState } from "react";

type LibraryTool = {
  id: string;
  label: string;
  title: string;
  description: string;
  href: string;
  action: string;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imageCrop?: "room";
  external?: boolean;
  icon: LucideIcon;
};

const tools: LibraryTool[] = [
  {
    id: "horario",
    label: "Horario",
    title: "Horario de atención",
    description:
      "Lunes y martes, 7:00 a. m.–7:00 p. m. · Miércoles a viernes, 7:00 a. m.–6:00 p. m. · Sábado, 8:00 a. m.–12:00 p. m.",
    href: "/contacto",
    action: "Conocé ubicación y contacto",
    image: "/images/uam-library/estanterias-4.jpg",
    imageAlt: "Estudiante leyendo mientras recorre las estanterías de la Biblioteca UAM",
    imageWidth: 7976,
    imageHeight: 5317,
    icon: CalendarClock
  },
  {
    id: "reserva",
    label: "Reserva de salas",
    title: "Reserva de sala Rubén Darío",
    description:
      "Registrá tus datos e indicá tipo de usuario, carrera y CIF para solicitar el espacio.",
    href: "/servicios/reserva-de-espacios",
    action: "Reservá la sala",
    image: "/images/uam-library/reserva-sala-ruben-dario.jpg",
    imageAlt: "Sala Rubén Darío de la Biblioteca UAM",
    imageWidth: 772,
    imageHeight: 642,
    imageCrop: "room",
    icon: DoorOpen
  },
  {
    id: "asesoria",
    label: "Asesorías en línea",
    title: "Asesorías en línea",
    description:
      "Atención personalizada, asesoría en tiempo real y apoyo para optimizar tu búsqueda.",
    href: "/servicios/asesoria-bibliografica",
    action: "Solicitá asesoría",
    image: "/images/uam-library/estudiantes-biblioteca.jpg",
    imageAlt: "Estudiantes de la UAM trabajando juntos en la biblioteca",
    imageWidth: 1248,
    imageHeight: 624,
    icon: Headphones
  },
  {
    id: "sugerencias",
    label: "Sugerencias bibliográficas",
    title: "Sugerencias bibliográficas",
    description:
      "Sugerí adquisiciones bibliográficas para que sean evaluadas junto con las autoridades de Facultad.",
    href: "https://docs.google.com/forms/d/e/1FAIpQLSeTr5tzEUekH1RQGPfbFc5YYVNo7lyVsp_bkY5QffSsR9RURQ/viewform?usp=preview",
    action: "Sugerí una obra",
    image: "/images/uam-library/estanterias.jpg",
    imageAlt: "Colección bibliográfica disponible en las estanterías de la Biblioteca UAM",
    imageWidth: 8207,
    imageHeight: 5471,
    external: true,
    icon: BookPlus
  }
];

export function LibraryTools() {
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState(tools[0]?.id ?? "horario");
  const active = tools.find((tool) => tool.id === activeId) ?? tools[0];
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);

  if (!active) return null;

  const selectFromKeyboard = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | undefined;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % tools.length;
    }
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tools.length) % tools.length;
    }
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tools.length - 1;
    if (nextIndex === undefined) return;

    event.preventDefault();
    const nextTool = tools[nextIndex];
    if (!nextTool) return;
    setActiveId(nextTool.id);
    tabsRef.current[nextIndex]?.focus();
  };

  return (
    <div className="library-tools">
      <div className="library-tools__choices" role="tablist" aria-label="Servicios de biblioteca">
        {tools.map((tool, index) => {
          const Icon = tool.icon;
          const selected = tool.id === active.id;
          return (
            <button
              ref={(node) => {
                tabsRef.current[index] = node;
              }}
              key={tool.id}
              type="button"
              role="tab"
              id={`library-tool-${tool.id}`}
              aria-selected={selected}
              aria-controls="library-tool-detail"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(tool.id)}
              onKeyDown={(event) => selectFromKeyboard(event, index)}
            >
              <span className="library-tools__tab-icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="library-tools__tab-label">{tool.label}</span>
              <span className="library-tools__tab-arrow" aria-hidden="true">
                →
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="library-tool-detail"
        className="library-tools__detail"
        role="tabpanel"
        aria-labelledby={`library-tool-${active.id}`}
        aria-live="polite"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            className="library-tools__panel"
            initial={{ opacity: 0, transform: reduced ? "none" : "translate3d(10px, 0, 0)" }}
            animate={{ opacity: 1, transform: "translate3d(0, 0, 0)" }}
            exit={{ opacity: 0, transform: reduced ? "none" : "translate3d(-10px, 0, 0)" }}
            transition={{ duration: reduced ? 0 : 0.28, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="library-tools__copy">
              <p>{active.label}</p>
              <h3>{active.title}</h3>
              <span>{active.description}</span>
              {active.external ? (
                <a href={active.href} target="_blank" rel="noopener noreferrer">
                  {active.action} <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <Link href={active.href}>
                  {active.action} <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>

            <figure className="library-tools__photo" data-crop={active.imageCrop}>
              <Image
                src={active.image}
                alt={active.imageAlt}
                width={active.imageWidth}
                height={active.imageHeight}
                sizes="(max-width: 850px) 100vw, 34vw"
              />
            </figure>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import styles from "./servicios.module.css";

export type ServiceGroup = "information" | "spaces" | "guidance";

export type ServiceEntry = {
  title: string;
  description: string;
  meta: string;
  href: string;
  action: string;
  group: ServiceGroup;
};

const filters: readonly { value: "all" | ServiceGroup; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "information", label: "Encontrar información" },
  { value: "spaces", label: "Usar espacios" },
  { value: "guidance", label: "Recibir acompañamiento" }
];

export function ServiceExplorer({ services }: { services: readonly ServiceEntry[] }) {
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]["value"]>("all");
  const reduced = useReducedMotion();
  const visibleServices =
    activeFilter === "all"
      ? services
      : services.filter((service) => service.group === activeFilter);

  return (
    <>
      <div className={styles.filters} role="group" aria-label="Filtrar servicios por necesidad">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={activeFilter === filter.value}
            onClick={() => setActiveFilter(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <p className={styles.resultCount} aria-live="polite">
        {visibleServices.length}{" "}
        {visibleServices.length === 1 ? "servicio disponible" : "servicios disponibles"}
      </p>

      <motion.ul layout={!reduced} className={styles.serviceList}>
        <AnimatePresence initial={false} mode="popLayout">
          {visibleServices.map((service) => (
            <motion.li
              layout={!reduced}
              key={`${service.title}-${service.href}`}
              initial={reduced ? false : { opacity: 0, transform: "translate3d(0, 10px, 0)" }}
              animate={{ opacity: 1, transform: "translate3d(0, 0, 0)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, transform: "translate3d(0, -8px, 0)" }}
              transition={{ duration: reduced ? 0.1 : 0.28, ease: [0.23, 1, 0.32, 1] }}
            >
              <Link href={service.href}>
                <span className={styles.serviceMeta}>{service.meta}</span>
                <span className={styles.serviceCopy}>
                  <strong>{service.title}</strong>
                  <small>{service.description}</small>
                </span>
                <span className={styles.serviceAction}>
                  {service.action} <i aria-hidden="true">↗</i>
                </span>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  );
}

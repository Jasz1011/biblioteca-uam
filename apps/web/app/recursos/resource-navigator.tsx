"use client";

import Link from "next/link";
import { BookOpen, Database, ExternalLink, FileText, Newspaper } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { ResourceEntry } from "./resources-experience";
import styles from "./recursos.module.css";

const icons = {
  book: BookOpen,
  thesis: FileText,
  journal: Newspaper,
  database: Database
};

export function ResourceNavigator({ resources }: { resources: readonly ResourceEntry[] }) {
  const [activeId, setActiveId] = useState(resources[0]?.id ?? "");
  const reduced = useReducedMotion();
  const activeResource = resources.find((resource) => resource.id === activeId) ?? resources[0];

  if (!activeResource) return null;

  const ActiveIcon = icons[activeResource.kind];
  const actionContent = (
    <>
      {activeResource.action}
      {activeResource.external ? (
        <ExternalLink aria-hidden="true" />
      ) : (
        <span aria-hidden="true">→</span>
      )}
      {activeResource.external ? (
        <span className="sr-only">
          {activeResource.protected
            ? " (requiere acceso institucional; destino externo)"
            : " (se abre en otra pestaña)"}
        </span>
      ) : null}
    </>
  );

  return (
    <div className={styles.navigator}>
      <div className={styles.navigatorTabs} role="tablist" aria-label="Elegí qué querés encontrar">
        {resources.map((resource, index) => {
          const Icon = icons[resource.kind];
          const selected = resource.id === activeResource.id;

          return (
            <button
              key={resource.id}
              id={`resource-tab-${resource.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="resource-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(resource.id)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                event.preventDefault();
                const direction = event.key === "ArrowDown" ? 1 : -1;
                const nextIndex = (index + direction + resources.length) % resources.length;
                const next = resources[nextIndex];
                if (!next) return;
                setActiveId(next.id);
                document.getElementById(`resource-tab-${next.id}`)?.focus();
              }}
            >
              <span className={styles.tabNumber}>{String(index + 1).padStart(2, "0")}</span>
              <Icon aria-hidden="true" />
              <span>{resource.prompt}</span>
              <i aria-hidden="true">↗</i>
            </button>
          );
        })}
      </div>

      <div
        id="resource-panel"
        className={styles.navigatorPanel}
        role="tabpanel"
        aria-labelledby={`resource-tab-${activeResource.id}`}
        tabIndex={0}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeResource.id}
            className={styles.panelInner}
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? {} : { opacity: 0, y: -8 }}
            transition={{ duration: reduced ? 0 : 0.28, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className={styles.panelIcon} aria-hidden="true">
              <ActiveIcon />
            </div>
            <p>{activeResource.detail}</p>
            <h3>{activeResource.title}</h3>
            <span className={styles.panelDescription}>{activeResource.description}</span>
            {activeResource.external ? (
              <a
                className={styles.panelAction}
                href={activeResource.href}
                {...(!activeResource.protected
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {actionContent}
              </a>
            ) : (
              <Link className={styles.panelAction} href={activeResource.href}>
                {actionContent}
              </Link>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

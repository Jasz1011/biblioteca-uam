"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, Mail, Phone } from "lucide-react";
import type { LibraryTeamMember } from "./biblioteca-content";
import styles from "./entre-estantes.module.css";

export function TeamDesk({ team }: { team: readonly LibraryTeamMember[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyboard(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number;
    switch (event.key) {
      case "ArrowDown":
        nextIndex = (index + 1) % team.length;
        break;
      case "ArrowUp":
        nextIndex = (index - 1 + team.length) % team.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = team.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setActiveIndex(nextIndex);
    buttons.current[nextIndex]?.focus();
  }

  return (
    <div className={styles.teamDesk}>
      <div
        className={styles.roster}
        role="tablist"
        aria-label="Personas del equipo"
        aria-orientation="vertical"
      >
        {team.map((member, index) => (
          <button
            key={member.id}
            id={`equipo-tab-${member.id}`}
            type="button"
            role="tab"
            ref={(button) => {
              buttons.current[index] = button;
            }}
            className={styles.profileTab}
            aria-selected={activeIndex === index}
            aria-controls={`equipo-perfil-${member.id}`}
            tabIndex={activeIndex === index ? 0 : -1}
            onClick={() => setActiveIndex(index)}
            onKeyDown={(event) => handleKeyboard(event, index)}
          >
            <span className={styles.portrait} data-person={member.id} aria-hidden="true" />
            <span className={styles.tabName}>
              <strong>{member.name}</strong>
              <span>{member.role}</span>
            </span>
            <ArrowRight className={styles.tabArrow} aria-hidden="true" />
          </button>
        ))}
      </div>

      {team.map((member, index) => (
        <article
          key={member.id}
          id={`equipo-perfil-${member.id}`}
          className={styles.profile}
          role="tabpanel"
          aria-labelledby={`equipo-tab-${member.id}`}
          tabIndex={0}
          hidden={activeIndex !== index}
        >
          <div className={styles.profileHeader}>
            <span className={styles.portrait} data-person={member.id} aria-hidden="true" />
            <div>
              <h3>{member.name}</h3>
              <p>{member.role}</p>
            </div>
          </div>
          <address className={styles.profileContact}>
            <a href={`mailto:${member.email}`}>
              <Mail aria-hidden="true" /> {member.email}
            </a>
            <span>
              <Phone aria-hidden="true" /> Ext. {member.extension}
            </span>
          </address>
          <div className={styles.formation}>
            <h4>Formación publicada</h4>
            <p>{member.education}</p>
            <p>
              <strong>Cursando:</strong> {member.studies}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

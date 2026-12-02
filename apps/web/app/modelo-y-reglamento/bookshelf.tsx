"use client";

import { BookOpen, Download, ExternalLink, LibraryBig } from "lucide-react";
import { useRef, useState } from "react";
import { documentUrl, libraryDocuments, type LibraryDocument } from "./documents";
import { BookReader } from "./book-reader";
import styles from "./library-documents.module.css";

export function Bookshelf() {
  const [selected, setSelected] = useState<LibraryDocument | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <div className={styles.shelf}>
        {libraryDocuments.map((document, index) => (
          <article className={styles.volume} data-volume={document.id} key={document.id}>
            <div className={styles.coverStage} aria-hidden="true">
              <span className={styles.shelfIndex}>0{index + 1}</span>
              <div className={styles.cover}>
                <div className={styles.coverFace}>
                  <span className={styles.coverLabel}>Biblioteca UAM</span>
                  <div className={styles.coverTitle}>{document.title}</div>
                  <LibraryBig className={styles.coverMark} strokeWidth={0.7} />
                  <span className={styles.coverFoot}>Pablo Antonio Cuadra</span>
                </div>
              </div>
            </div>
            <div className={styles.volumeInfo}>
              <p className={styles.edition}>{document.edition}</p>
              <h3>{document.title}</h3>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.primaryButton}
                  aria-label={`Vista previa: ${document.title}`}
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    opener.current = event.currentTarget;
                    setSelected(document);
                  }}
                >
                  <BookOpen aria-hidden="true" /> Vista previa
                </button>
                <a
                  className={styles.secondaryButton}
                  href={`${documentUrl(document.id)}?download=1`}
                  download={document.filename}
                  aria-label={`Descargar PDF: ${document.title}`}
                >
                  <Download aria-hidden="true" /> Descargar PDF
                </a>
              </div>
              <a
                className={styles.source}
                href={document.source}
                target="_blank"
                rel="noopener noreferrer"
              >
                PDF original en Biblioteca UAM <ExternalLink aria-hidden="true" />
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </div>
          </article>
        ))}
      </div>
      {selected ? (
        <BookReader
          document={selected}
          onClose={() => {
            setSelected(null);
            requestAnimationFrame(() => opener.current?.focus());
          }}
        />
      ) : null}
    </>
  );
}

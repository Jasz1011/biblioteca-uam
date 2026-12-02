"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Download,
  ExternalLink,
  LoaderCircle,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut
} from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { documentUrl, type LibraryDocument } from "./documents";
import styles from "./library-documents.module.css";

type LoadState =
  { status: "loading" } | { status: "ready"; pdf: PDFDocumentProxy } | { status: "error" };

const spreadQuery = "(min-width: 760px)";
function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(spreadQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
function isWide() {
  return window.matchMedia(spreadQuery).matches;
}
const serverIsWide = () => false;

function PdfPage({ pdf, number }: { pdf: PDFDocumentProxy; number: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let active = true;
    let task: RenderTask | undefined;
    let releasePage: (() => void) | undefined;

    async function draw(target: HTMLCanvasElement) {
      try {
        const page = await pdf.getPage(number);
        if (!active) return;
        releasePage = () => page.cleanup();
        const natural = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({
          scale: 1440 / Math.max(natural.width, natural.height)
        });
        target.width = Math.ceil(viewport.width);
        target.height = Math.ceil(viewport.height);
        task = page.render({ canvas: target, viewport });
        await task.promise;
        if (active) setStatus("ready");
      } catch {
        if (active) setStatus("error");
      }
    }
    void draw(canvas);

    return () => {
      active = false;
      task?.cancel();
      releasePage?.();
    };
  }, [number, pdf]);

  return (
    <div className={styles.pdfPage} data-status={status}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Página ${number}`}
        hidden={status !== "ready"}
      />
      {status === "loading" ? (
        <div className={styles.pageMessage}>Preparando página {number}…</div>
      ) : null}
      {status === "error" ? (
        <div className={styles.pageMessage} role="alert">
          No se pudo mostrar la página {number}. Podés abrir el PDF original.
        </div>
      ) : null}
    </div>
  );
}

export function BookReader({
  document,
  onClose
}: {
  document: LibraryDocument;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [position, setPosition] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const wide = useSyncExternalStore(subscribeWide, isWide, serverIsWide);
  const pdfUrl = documentUrl(document.id);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    closeRef.current?.focus();
    const previousOverflow = window.document.body.style.overflow;
    window.document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      window.document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    let active = true;
    let task: PDFDocumentLoadingTask | undefined;

    async function loadPdf() {
      try {
        const { getDocument } = await import("./pdf-loader");
        if (!active) return;
        task = getDocument({
          url: pdfUrl,
          useWasm: false,
          wasmUrl: new URL("/modelo-y-reglamento/decoder/", window.location.origin).href,
          stopAtErrors: true,
          disableAutoFetch: true,
          disableRange: true
        });
        const pdf = await task.promise;
        if (active) setLoad({ status: "ready", pdf });
      } catch {
        if (active) setLoad({ status: "error" });
      }
    }
    void loadPdf();
    return () => {
      active = false;
      void task?.destroy().catch(() => {});
    };
  }, [attempt, pdfUrl]);

  const total = load.status === "ready" ? load.pdf.numPages : 0;
  const spread = wide && !zoom && position > 1;
  const first = spread ? position - (position % 2) : position;
  const last = spread ? Math.min(first + 1, total) : first;
  const hasPair = last > first;

  function goTo(page: number) {
    if (page < 1 || page > total || page === position) return;
    setDirection(page < position ? "backward" : "forward");
    setPosition(page);
    viewportRef.current?.scrollTo(0, 0);
  }

  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof HTMLSelectElement) return;
    if (event.key === "ArrowLeft" || event.key === "PageUp") {
      if (zoom && event.key === "ArrowLeft" && event.target === viewportRef.current) return;
      event.preventDefault();
      goTo(first - 1);
    }
    if (event.key === "ArrowRight" || event.key === "PageDown") {
      if (zoom && event.key === "ArrowRight" && event.target === viewportRef.current) return;
      event.preventDefault();
      goTo(last + 1);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.reader}
      aria-labelledby="titulo-lector"
      onKeyDown={handleKey}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.readerLayout}>
        <header className={styles.readerHeader}>
          <div className={styles.readerTitle}>
            <BookOpen aria-hidden="true" />
            <div>
              <p>Vista previa</p>
              <h2 id="titulo-lector">{document.title}</h2>
            </div>
          </div>
          <div className={styles.readerTools}>
            <a
              className={styles.iconButton}
              href={`${pdfUrl}?download=1`}
              download={document.filename}
              aria-label="Descargar PDF"
              title="Descargar PDF"
            >
              <Download aria-hidden="true" />
            </a>
            <button
              className={styles.iconButton}
              type="button"
              disabled={load.status !== "ready"}
              aria-label={zoom ? "Restaurar tamaño" : "Ampliar página"}
              aria-pressed={zoom}
              title={zoom ? "Restaurar tamaño" : "Ampliar página"}
              onClick={() => {
                setZoom(!zoom);
                viewportRef.current?.scrollTo(0, 0);
              }}
            >
              {zoom ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />}
            </button>
            <button
              ref={closeRef}
              className={styles.iconButton}
              type="button"
              onClick={onClose}
              aria-label="Cerrar vista previa"
              title="Cerrar vista previa"
            >
              <X aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          ref={viewportRef}
          className={styles.viewport}
          data-zoom={zoom}
          role="region"
          aria-label="Páginas del documento"
          tabIndex={0}
        >
          {load.status === "loading" ? (
            <div className={styles.readerState} role="status">
              <LoaderCircle className={styles.spinner} aria-hidden="true" />
              Abriendo el documento…
            </div>
          ) : null}
          {load.status === "error" ? (
            <div className={styles.readerState}>
              <p role="alert">No pudimos cargar la vista previa.</p>
              <button
                className={styles.primaryButton}
                type="button"
                onClick={() => {
                  setLoad({ status: "loading" });
                  setAttempt((value) => value + 1);
                }}
              >
                <RotateCcw aria-hidden="true" /> Reintentar
              </button>
            </div>
          ) : null}
          {load.status === "ready" ? (
            <div className={styles.bookFrame} data-pair={hasPair} data-direction={direction}>
              <PdfPage key={first} number={first} pdf={load.pdf} />
              {hasPair ? <PdfPage key={last} number={last} pdf={load.pdf} /> : null}
            </div>
          ) : null}
        </div>

        <footer className={styles.readerFooter}>
          <div className={styles.pagination} aria-label="Navegación del libro">
            <button
              className={styles.iconButton}
              type="button"
              disabled={first <= 1 || !total}
              aria-label="Página anterior"
              title="Página anterior"
              onClick={() => goTo(first - 1)}
            >
              <ArrowLeft aria-hidden="true" />
            </button>
            <div className={styles.pageNumber}>
              <span className={styles.counter} aria-live="polite">
                {total ? `${hasPair ? `${first}–${last}` : first} / ${total}` : "—"}
                <ChevronDown aria-hidden="true" />
              </span>
              <label className="sr-only" htmlFor="paginas-pdf">
                Ir a página
              </label>
              <select
                id="paginas-pdf"
                value={total ? position : ""}
                disabled={!total}
                title="Ir a página"
                onChange={(event) => goTo(Number(event.target.value))}
              >
                {!total ? <option value="">Ir a página</option> : null}
                {Array.from({ length: total }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    Página {index + 1}
                  </option>
                ))}
              </select>
            </div>
            <button
              className={styles.iconButton}
              type="button"
              disabled={last >= total}
              aria-label="Página siguiente"
              title="Página siguiente"
              onClick={() => goTo(last + 1)}
            >
              <ArrowRight aria-hidden="true" />
            </button>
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
        </footer>
      </div>
    </dialog>
  );
}

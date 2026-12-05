"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, FileText, FolderOpen, Plus, ShieldCheck } from "lucide-react";
import {
  editorialMetadataSchema,
  editorialPdfMaxBytes,
  editorialStateLabels,
  editorialStateSchema,
  materialLabels,
  materialTypeSchema,
  type EditorialDetail,
  type EditorialList,
  type EditorialMetadata,
  type EditorialTransition,
  type MaterialType
} from "@biblioteca-uam/contracts";
import s from "./editorial.module.css";

const root = "/gestion/tesis/editorial";
const api = "/api/gestion/editorial";
const actions: Record<EditorialTransition, string> = {
  submit: "Enviar a revisión",
  return: "Devolver a borrador",
  approve: "Aprobar versión",
  publish: "Publicar en BiblioUAM",
  withdraw: "Retirar del catálogo",
  revise: "Crear nueva versión"
};
const eventLabels: Record<string, string> = {
  ...actions,
  create: "Borrador creado",
  edit: "Ficha actualizada",
  attach: "PDF vinculado"
};
const stageHints = {
  DRAFT: "Al guardar la ficha no se publica. Completá los datos y enviá esta versión a revisión.",
  IN_REVIEW: "Revisá esta versión y su procedencia. Aprobar no publica.",
  APPROVED:
    "La versión está aprobada. Una persona con permiso de publicación puede hacerla visible.",
  PUBLISHED: "Esta versión está visible. Las correcciones se preparan en una nueva versión.",
  WITHDRAWN: "La ficha no se ofrece en el catálogo. Se conservan el archivo y el historial."
};
const timestamp = new Intl.DateTimeFormat("es-NI", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Managua"
});
const blank = editorialMetadataSchema.parse({ materialType: "THESIS", title: "Sin título" });
const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
};

function MetadataForm({
  initial,
  pending,
  onSave,
  creating
}: {
  initial: EditorialMetadata;
  pending: boolean;
  onSave: (form: FormData) => void;
  creating: boolean;
}) {
  const [type, setType] = useState<MaterialType>(initial.materialType);
  return (
    <form
      className={s.form}
      onSubmit={(event) => {
        event.preventDefault();
        onSave(new FormData(event.currentTarget));
      }}
    >
      <fieldset className={s.group} disabled={pending}>
        <legend>Datos bibliográficos</legend>
        <label>
          Tipo de material
          <select
            name="materialType"
            value={type}
            onChange={(event) => {
              const result = materialTypeSchema.safeParse(event.target.value);
              if (result.success) setType(result.data);
            }}
          >
            {materialTypeSchema.options.map((item) => (
              <option key={item} value={item}>
                {materialLabels[item]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Título{" "}
          <input
            name="title"
            required
            minLength={3}
            maxLength={200}
            defaultValue={creating ? "" : initial.title}
          />
        </label>
        <label>
          Autoría{" "}
          <small>Una autoría por línea; en revistas puede indicarse solo la entidad editora.</small>
          <textarea
            name="authors"
            defaultValue={initial.authors.join("\n")}
            rows={2}
            maxLength={3200}
          />
        </label>
        <label>
          Resumen{" "}
          <textarea name="abstract" defaultValue={initial.abstract} rows={4} maxLength={4000} />
        </label>
        <label>
          Área académica <input name="faculty" maxLength={160} defaultValue={initial.faculty} />
        </label>
        <label>
          Año{" "}
          <input
            className={s.year}
            name="year"
            inputMode="numeric"
            pattern="[1-9][0-9]{3}"
            maxLength={4}
            defaultValue={initial.year ?? ""}
          />
        </label>
        <label>
          Palabras clave <small>Una por línea (opcional).</small>
          <textarea
            name="keywords"
            defaultValue={initial.keywords.join("\n")}
            rows={2}
            maxLength={2000}
          />
        </label>
        {type === "THESIS" ? (
          <label>
            Carrera o programa{" "}
            <input name="program" maxLength={160} defaultValue={initial.program} />
          </label>
        ) : (
          <label>
            Editorial o entidad editora{" "}
            <input name="publisher" maxLength={160} defaultValue={initial.publisher} />
          </label>
        )}
        {type === "BOOK" ? (
          <>
            <label>
              Edición (opcional){" "}
              <input name="edition" maxLength={120} defaultValue={initial.edition} />
            </label>
            <label>
              ISBN (si existe) <input name="isbn" maxLength={24} defaultValue={initial.isbn} />
            </label>
          </>
        ) : null}
        {type === "JOURNAL" ? (
          <>
            <label>
              Medio de publicación{" "}
              <input name="medium" maxLength={120} defaultValue={initial.medium} />
            </label>
            <label>
              ISSN (si existe) <input name="issn" maxLength={16} defaultValue={initial.issn} />
            </label>
          </>
        ) : null}
      </fieldset>
      <fieldset className={s.group} disabled={pending}>
        <legend>Fuente y permisos de uso</legend>
        <label>
          Enlace a la ficha de Acervo UAM (opcional)
          <input name="sourceUrl" type="url" maxLength={300} defaultValue={initial.sourceUrl} />
        </label>
        <label>
          Procedencia <small>Identificá la fuente o el registro del que proviene la ficha.</small>
          <input name="source" maxLength={300} defaultValue={initial.source} />
        </label>
        <label>
          Derechos y condiciones de acceso{" "}
          <small>
            Registrá quién autorizó el uso y qué se puede ofrecer. Este dato no se publica.
          </small>
          <textarea name="rightsNote" rows={2} maxLength={500} defaultValue={initial.rightsNote} />
        </label>
      </fieldset>
      <button type="submit" className={s.primary} disabled={pending}>
        {pending ? "Guardando…" : creating ? "Crear borrador" : "Guardar cambios"}
      </button>
    </form>
  );
}

function available(
  entry: EditorialDetail,
  { edit, review, publish }: EditorialList["capabilities"]
): EditorialTransition[] {
  const result: EditorialTransition[] = [];
  if (edit && entry.state === "DRAFT") result.push("submit");
  if (review && entry.state === "IN_REVIEW") result.push("approve");
  if (review && (entry.state === "IN_REVIEW" || entry.state === "APPROVED")) result.push("return");
  if (publish && entry.state === "APPROVED") result.push("publish");
  if (publish && entry.publishedRevision !== null) result.push("withdraw");
  if (edit && (entry.state === "PUBLISHED" || entry.state === "WITHDRAWN")) result.push("revise");
  return result;
}

export function EditorialDesk({
  list,
  entry,
  creating,
  search
}: {
  list: EditorialList;
  entry: EditorialDetail | null;
  creating: boolean;
  search: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [confirmation, setConfirmation] = useState<EditorialTransition | null>(null);
  const filter = new URLSearchParams(search);
  const href = (key: string, value: string) => {
    const params = new URLSearchParams(search);
    params.set(key, value);
    return `${root}?${params}`;
  };
  const canCreate = creating && list.capabilities.edit;
  const editable = entry?.state === "DRAFT" && list.capabilities.edit;
  const scope = entry ? available(entry, list.capabilities) : [];

  async function mutate(
    path: string,
    method: "POST" | "PATCH",
    payload: FormData | object,
    success: string,
    newEntry = false
  ) {
    if (pending) return;
    setPending(true);
    setMessage(null);
    try {
      const response = await fetch(api + path, {
        method,
        cache: "no-store",
        ...(payload instanceof FormData
          ? { body: payload }
          : {
              body: JSON.stringify(payload),
              headers: { "Content-Type": "application/json" }
            })
      });
      const result = (await response.json()) as { message?: unknown; data?: { id?: string } };
      if (!response.ok) {
        setMessage({
          text:
            typeof result.message === "string"
              ? result.message
              : "No se pudo completar la operación.",
          error: true
        });
        return;
      }
      setConfirmation(null);
      setMessage({ text: success, error: false });
      if (newEntry && result.data?.id) router.replace(href("ficha", result.data.id));
      else router.refresh();
    } catch {
      setMessage({
        text: "No se pudo confirmar la operación. Actualizá el expediente antes de reintentar.",
        error: true
      });
    } finally {
      setPending(false);
    }
  }

  function save(data: FormData) {
    const year = text(data, "year");
    const lines = (name: string) =>
      text(data, name)
        .split(/\r?\n/)
        .map((part) => part.trim())
        .filter(Boolean);
    const parsed = editorialMetadataSchema.safeParse({
      materialType: text(data, "materialType"),
      title: text(data, "title"),
      authors: lines("authors"),
      abstract: text(data, "abstract"),
      faculty: text(data, "faculty"),
      year: year ? Number(year) : null,
      keywords: lines("keywords"),
      program: text(data, "program"),
      publisher: text(data, "publisher"),
      edition: text(data, "edition"),
      isbn: text(data, "isbn"),
      issn: text(data, "issn"),
      medium: text(data, "medium"),
      source: text(data, "source"),
      sourceUrl: text(data, "sourceUrl"),
      rightsNote: text(data, "rightsNote")
    });
    if (!parsed.success)
      return setMessage({
        text:
          parsed.error.issues[0]?.path[0] === "sourceUrl"
            ? "Usá el enlace HTTPS de una ficha de Acervo UAM o dejá ese campo vacío."
            : "Revisá el título, el año y los límites de cada campo antes de guardar.",
        error: true
      });
    if (canCreate) void mutate("", "POST", parsed.data, "Borrador guardado.", true);
    else if (entry && editable)
      void mutate(
        `/${entry.id}`,
        "PATCH",
        { version: entry.version, metadata: parsed.data },
        "Cambios guardados."
      );
  }

  function attach(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!entry || !editable) return;
    const data = new FormData(event.currentTarget);
    const file = data.get("document");
    if (!(file instanceof File) || !file.size || file.size > editorialPdfMaxBytes)
      return setMessage({ text: "Seleccioná un PDF de hasta 10 MB.", error: true });
    data.set("version", String(entry.version));
    void mutate(`/${entry.id}/document`, "POST", data, "PDF vinculado al borrador.");
  }

  function move(action: EditorialTransition, note = "") {
    if (entry)
      void mutate(
        `/${entry.id}/transition`,
        "POST",
        { version: entry.version, action, note },
        `${actions[action]}: operación registrada.`
      );
  }

  return (
    <main className={s.page}>
      <div className={s.wrap}>
        <header className={s.header}>
          <Link className={s.back} href="/gestion/tesis">
            <ArrowLeft size={16} aria-hidden="true" /> Inventario BiblioUAM
          </Link>
          <span className={s.stamp}>
            <ShieldCheck size={16} aria-hidden="true" /> Acceso bibliotecario
          </span>
        </header>
        <div className={s.lead}>
          <div>
            <p className={s.kicker}>Biblioteca Pablo Antonio Cuadra</p>
            <h1>Gestión editorial</h1>
            <p>Creá, revisá y publicá fichas de tesis, libros y revistas.</p>
          </div>
          {list.capabilities.edit ? (
            <Link className={s.primary} href={`${root}?nueva=1`}>
              <Plus size={17} aria-hidden="true" /> Nueva ficha
            </Link>
          ) : null}
        </div>
        {message ? (
          <p
            className={message.error ? s.error : s.feedback}
            role={message.error ? "alert" : "status"}
          >
            {message.text}
            {message.error ? (
              <>
                {" "}
                <button
                  className={s.secondary}
                  disabled={pending}
                  onClick={() => {
                    router.refresh();
                    setMessage(null);
                  }}
                >
                  Actualizar
                </button>
              </>
            ) : null}
          </p>
        ) : null}
        <div className={s.workspace}>
          <aside className={s.queue} aria-labelledby="edition-queue">
            <div className={s.queueHeader}>
              <h2 id="edition-queue">Expedientes</h2>
              <span>{list.total}</span>
            </div>
            <form className={s.form} action={root} key={search}>
              <label>
                Buscar por título{" "}
                <input
                  name="q"
                  type="search"
                  maxLength={120}
                  defaultValue={filter.get("q") ?? ""}
                />
              </label>
              <label>
                Estado{" "}
                <select name="state" defaultValue={filter.get("state") ?? ""}>
                  <option value="">Todos</option>
                  {editorialStateSchema.options.map((state) => (
                    <option key={state} value={state}>
                      {editorialStateLabels[state]}
                    </option>
                  ))}
                </select>
              </label>
              <button className={s.secondary}>Filtrar</button>
            </form>
            {list.records.length ? (
              <ul className={s.queueList}>
                {list.records.map((row) => (
                  <li key={row.id}>
                    <Link
                      aria-current={!creating && entry?.id === row.id ? "true" : undefined}
                      href={href("ficha", row.id)}
                      prefetch={false}
                    >
                      <span className={s.kicker}>
                        {materialLabels[row.materialType]} · {editorialStateLabels[row.state]}
                      </span>
                      <strong>{row.title}</strong>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No hay fichas para esta búsqueda.</p>
            )}
            {list.pages > 1 ? (
              <nav className={s.pager} aria-label="Páginas de expedientes">
                {list.page > 1 ? (
                  <Link href={href("page", String(list.page - 1))}>Anterior</Link>
                ) : null}
                <span>
                  {list.page} / {list.pages}
                </span>
                {list.page < list.pages ? (
                  <Link href={href("page", String(list.page + 1))}>Siguiente</Link>
                ) : null}
              </nav>
            ) : null}
          </aside>
          <section className={s.desk} aria-label="Expediente">
            {canCreate ? (
              <>
                <h2>Nuevo expediente</h2>
                <p>El título y el tipo bastan para guardar un borrador.</p>
                <MetadataForm key="new" initial={blank} pending={pending} onSave={save} creating />
              </>
            ) : entry ? (
              <>
                <header className={s.deskHeader}>
                  <p className={s.kicker}>
                    {materialLabels[entry.materialType]} · versión {entry.revision}
                  </p>
                  <h2>{entry.title}</h2>
                  {entry.publishedRevision !== null ? (
                    <p>
                      <Link href={`/bibliouam/${entry.slug}`}>
                        Ver ficha pública · v{entry.publishedRevision}
                      </Link>
                    </p>
                  ) : (
                    <p>No visible en el catálogo público.</p>
                  )}
                </header>
                <ol className={s.steps} aria-label="Estado de la versión">
                  {editorialStateSchema.options.map((state) => (
                    <li key={state} aria-current={state === entry.state ? "step" : undefined}>
                      {editorialStateLabels[state]}
                    </li>
                  ))}
                </ol>
                {editable ? (
                  <MetadataForm
                    key={`${entry.id}-${entry.version}`}
                    initial={entry.metadata}
                    pending={pending}
                    onSave={save}
                    creating={false}
                  />
                ) : (
                  <dl className={s.details}>
                    <div>
                      <dt>Responsable bibliográfico</dt>
                      <dd>
                        {entry.metadata.authors.join(", ") ||
                          entry.metadata.publisher ||
                          "Sin registrar"}
                      </dd>
                    </div>
                    <div>
                      <dt>Resumen</dt>
                      <dd>{entry.metadata.abstract || "Sin registrar"}</dd>
                    </div>
                    <div>
                      <dt>Clasificación y año</dt>
                      <dd>
                        {[
                          entry.metadata.faculty,
                          entry.metadata.program || entry.metadata.edition || entry.metadata.medium,
                          entry.metadata.year
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Sin registrar"}
                      </dd>
                    </div>
                    <div>
                      <dt>Identificador normalizado</dt>
                      <dd>{entry.metadata.isbn || entry.metadata.issn || "No registrado"}</dd>
                    </div>
                    <div>
                      <dt>Procedencia</dt>
                      <dd>{entry.metadata.source || "Sin registrar"}</dd>
                    </div>
                    <div>
                      <dt>Derechos y condiciones de acceso</dt>
                      <dd>{entry.metadata.rightsNote || "Sin registrar"}</dd>
                    </div>
                  </dl>
                )}
                <section className={s.document} aria-label="Documento privado">
                  <FileText size={22} aria-hidden="true" />
                  <div>
                    <h3>Documento privado</h3>
                    {entry.document ? (
                      <p>
                        <a href={`${api}/${entry.id}/document`}>{entry.document.filename}</a> ·{" "}
                        {Math.ceil(entry.document.size / 1024)} KB
                      </p>
                    ) : (
                      <p>No tiene PDF vinculado.</p>
                    )}
                    {editable ? (
                      <form className={s.documentControls} key={entry.version} onSubmit={attach}>
                        <label className={s.file}>
                          Adjuntar PDF <small>(hasta 10 MB)</small>
                          <input
                            type="file"
                            name="document"
                            accept=".pdf,application/pdf"
                            required
                            disabled={pending}
                          />
                        </label>
                        <button className={s.secondary} disabled={pending}>
                          {entry.document ? "Vincular nueva versión del PDF" : "Vincular PDF"}
                        </button>
                      </form>
                    ) : null}
                  </div>
                </section>
                <section className={s.next} aria-label="Acciones editoriales" key={entry.id}>
                  <h3 className={s.actionTitle}>Acciones editoriales</h3>
                  <p>{stageHints[entry.state]}</p>
                  <div className={s.actions}>
                    {scope.map((action) =>
                      action === "return" || action === "withdraw" ? (
                        <form
                          key={action}
                          onSubmit={(event) => {
                            event.preventDefault();
                            move(action, text(new FormData(event.currentTarget), "note"));
                          }}
                        >
                          <label>
                            {action === "return" ? "Motivo de corrección" : "Motivo de retirada"}
                            <input
                              name="note"
                              minLength={3}
                              maxLength={240}
                              required
                              disabled={pending}
                            />
                          </label>
                          <button className={s.secondary} disabled={pending}>
                            {actions[action]}
                          </button>
                        </form>
                      ) : action === "publish" && confirmation === "publish" ? (
                        <div key={action} className={s.actions}>
                          <button
                            className={s.primary}
                            disabled={pending}
                            onClick={() => move(action)}
                          >
                            Confirmar publicación
                          </button>
                          <button
                            className={s.secondary}
                            disabled={pending}
                            onClick={() => setConfirmation(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          key={action}
                          className={s.primary}
                          disabled={pending}
                          onClick={() =>
                            action === "publish" ? setConfirmation("publish") : move(action)
                          }
                        >
                          {actions[action]}
                        </button>
                      )
                    )}
                  </div>
                </section>
                <details className={s.history}>
                  <summary>Historial del expediente</summary>
                  <ol>
                    {entry.history.map((event) => (
                      <li key={event.id}>
                        <strong>{eventLabels[event.action] ?? event.action}</strong> · v
                        {event.revision} · {timestamp.format(new Date(event.createdAt))}
                        <br />
                        <span className={s.timelineName}>Identidad: {event.subject}</span>
                        {event.note ? <p>{event.note}</p> : null}
                      </li>
                    ))}
                  </ol>
                </details>
              </>
            ) : (
              <p>
                <FolderOpen size={19} aria-hidden="true" /> Seleccioná un expediente para consultar
                su estado o creá un borrador si tenés permiso de edición.
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

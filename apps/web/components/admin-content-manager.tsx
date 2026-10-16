"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Badge, Button, EmptyState, Input, Select } from "@biblioteca-uam/ui";
import type { AdminItem } from "@/lib/types";

interface Props {
  initialItems: AdminItem[];
  resource: string;
  label: string;
}
const empty = {
  title: "",
  slug: "",
  summary: "",
  body: "",
  status: "DRAFT" as const,
  category: "",
  audience: "",
  location: "",
  startsAt: "",
  accessUrl: ""
};

export function AdminContentManager({ initialItems, resource, label }: Props) {
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState<AdminItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);
  const values = useMemo(
    () =>
      editing
        ? {
            ...empty,
            ...editing,
            slug: editing.slug ?? "",
            category: editing.category ?? "",
            audience: editing.audience ?? "",
            location: editing.location ?? "",
            startsAt: editing.startsAt ? String(editing.startsAt).slice(0, 16) : "",
            accessUrl: editing.accessUrl ?? ""
          }
        : empty,
    [editing]
  );

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    const data = new FormData(event.currentTarget);
    const payload = Object.fromEntries(data.entries());
    if (editing) payload.version = String(editing.version);
    setPending(true);
    try {
      const response = await fetch(
        `/api/admin/content/${resource}${editing ? `/${editing.id}` : ""}`,
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, version: editing?.version })
        }
      );
      const result = (await response.json().catch(() => ({}))) as {
        data?: AdminItem;
        message?: string | string[];
      };
      if (!response.ok) {
        setFeedback({
          text: Array.isArray(result.message)
            ? result.message.join(" · ")
            : (result.message ?? "No fue posible guardar"),
          error: true
        });
        return;
      }
      if (editing)
        setItems((current) =>
          current.map((item) =>
            item.id === editing.id ? { ...item, ...payload, version: editing.version + 1 } : item
          )
        );
      else {
        const created = result.data;
        if (created) setItems((current) => [created, ...current]);
      }
      setFeedback({ text: editing ? "Cambios guardados" : "Contenido creado" });
      setEditing(null);
      setCreating(false);
    } catch {
      setFeedback({ text: "No fue posible conectar con la API para guardar", error: true });
    } finally {
      setPending(false);
    }
  }

  async function remove(item: AdminItem) {
    if (!window.confirm(`¿Eliminar “${item.title}”? Esta acción quedará auditada.`)) return;
    setPending(true);
    try {
      const response = await fetch(`/api/admin/content/${resource}/${item.id}`, {
        method: "DELETE"
      });
      if (!response.ok) {
        setFeedback({ text: "No fue posible eliminar el contenido", error: true });
        return;
      }
      setItems((current) => current.filter((candidate) => candidate.id !== item.id));
      setFeedback({ text: "Contenido eliminado" });
    } catch {
      setFeedback({ text: "No fue posible conectar con la API para eliminar", error: true });
    } finally {
      setPending(false);
    }
  }

  const showForm = creating || editing;
  return (
    <>
      <div className="admin-toolbar">
        <p>{items.length} registros</p>
        <Button
          disabled={pending}
          onClick={() => {
            setEditing(null);
            setCreating(true);
          }}
        >
          Crear {label.toLowerCase()}
        </Button>
      </div>
      {feedback && (
        <p
          className={`admin-feedback${feedback.error ? " admin-feedback--error" : ""}`}
          role={feedback.error ? "alert" : "status"}
        >
          {feedback.text}
        </p>
      )}
      {showForm && (
        <form className="admin-form" key={editing?.id ?? "new"} aria-busy={pending} onSubmit={save}>
          <h2>{editing ? `Editar ${label.toLowerCase()}` : `Crear ${label.toLowerCase()}`}</h2>
          <div className="admin-form__grid">
            <label>
              Título o pregunta
              <Input
                name="title"
                defaultValue={values.title}
                minLength={3}
                maxLength={180}
                required
              />
            </label>
            <label>
              Slug
              <Input
                name="slug"
                defaultValue={values.slug}
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                placeholder="se genera automáticamente"
              />
            </label>
          </div>
          <label>
            Resumen
            <Input
              name="summary"
              defaultValue={values.summary}
              minLength={10}
              maxLength={500}
              required
            />
          </label>
          <label>
            Contenido
            <textarea
              className="ui-input"
              name="body"
              defaultValue={values.body}
              minLength={10}
              maxLength={20000}
              required
            />
          </label>
          <div className="admin-form__grid">
            <label>
              Estado
              <Select name="status" defaultValue={values.status}>
                <option value="DRAFT">Borrador</option>
                <option value="PUBLISHED">Publicado</option>
              </Select>
            </label>
            {resource === "events" && (
              <label>
                Inicio
                <Input
                  name="startsAt"
                  type="datetime-local"
                  defaultValue={values.startsAt}
                  required
                />
              </label>
            )}
            {resource === "events" && (
              <label>
                Ubicación
                <Input name="location" defaultValue={values.location} />
              </label>
            )}
            {resource === "resources" && (
              <label>
                Categoría
                <Input name="category" defaultValue={values.category} />
              </label>
            )}
            {resource === "resources" && (
              <label>
                URL de acceso
                <Input name="accessUrl" type="url" defaultValue={values.accessUrl} />
              </label>
            )}
            {resource === "services" && (
              <label>
                Audiencia
                <Input name="audience" defaultValue={values.audience} />
              </label>
            )}
            {resource === "faq" && (
              <label>
                Categoría
                <Input name="category" defaultValue={values.category} />
              </label>
            )}
          </div>
          <div className="action-row">
            <Button disabled={pending} type="submit">
              {pending ? "Guardando…" : "Guardar"}
            </Button>
            <Button
              variant="quiet"
              type="button"
              disabled={pending}
              onClick={() => {
                setCreating(false);
                setEditing(null);
              }}
            >
              Cancelar
            </Button>
          </div>
        </form>
      )}
      {items.length ? (
        <div className="admin-list">
          {items.map((item) => (
            <article className="admin-row" key={item.id}>
              <div>
                <h2>{item.title}</h2>
                <p>{item.summary}</p>
                <div className="meta-row">
                  <Badge tone={item.status === "PUBLISHED" ? "success" : "warning"}>
                    {item.status === "PUBLISHED" ? "Publicado" : "Borrador"}
                  </Badge>
                  <span>Versión {item.version}</span>
                </div>
              </div>
              <div className="admin-row__actions">
                <Button
                  variant="secondary"
                  disabled={pending}
                  onClick={() => {
                    setCreating(false);
                    setEditing(item);
                  }}
                >
                  Editar
                </Button>
                <Button disabled={pending} variant="quiet" onClick={() => void remove(item)}>
                  Eliminar
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No hay contenido">Creá el primer registro de esta sección.</EmptyState>
      )}
    </>
  );
}

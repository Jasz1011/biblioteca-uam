"use client";

import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileCheck2,
  FileText,
  Files,
  LayoutDashboard,
  ListFilter,
  LockKeyhole,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X
} from "lucide-react";
import {
  emptyFilter,
  filterRecords,
  inventoryMetrics,
  workbenchRecords,
  workflow,
  type WorkbenchFilter,
  type WorkbenchRecord,
  type Workflow
} from "@/lib/thesis-workbench";
import s from "./workbench.module.css";

type View = "inventory" | "summary" | "rules";
const stateTone: Record<Workflow, string> = {
  Borrador: s.draft!,
  "En revisión": s.review!,
  Publicada: s.published!,
  Retirada: s.withdrawn!
};
const stateCopy: Record<Workflow, string> = {
  Borrador: "La ficha se prepara; todavía no está lista para solicitar revisión.",
  "En revisión": "Se comprobarían los metadatos, el documento y la autorización antes de publicar.",
  Publicada: "Escenario de ficha aprobada. En el sistema real, solo este estado sería público.",
  Retirada: "Se suspenderían nuevos accesos, conservando el registro y su historia."
};
const proposedPermissions = [
  ["Consultar inventario", "Ver fichas, documentos y estados autorizados."],
  ["Editar metadatos", "Registrar o corregir borradores, conservando versiones."],
  ["Cargar documentos", "Añadir PDF o anexos privados y comprobar su integridad."],
  ["Revisar", "Comprobar integridad, clasificación y autorización de publicación."],
  ["Publicar y retirar", "Decidir visibilidad sin eliminar automáticamente archivos."],
  ["Ver métricas", "Consultar indicadores agregados del inventario autorizado."]
];
function State({ value }: { value: Workflow }) {
  return (
    <span className={s.state + " " + stateTone[value]}>
      <i aria-hidden="true" />
      {value}
    </span>
  );
}

export function Workbench({ name }: { name: string }) {
  const [view, setView] = useState<View>("inventory");
  const [filter, setFilter] = useState<WorkbenchFilter>(emptyFilter);
  const [sort, setSort] = useState("added");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [selected, setSelected] = useState<WorkbenchRecord | null>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const deferredQuery = useDeferredValue(filter.query);
  const careers = useMemo(
    () =>
      [...new Set(workbenchRecords.map((x) => x.career!))].sort((a, b) => a.localeCompare(b, "es")),
    []
  );
  const years = useMemo(
    () => [...new Set(workbenchRecords.map((x) => x.year))].sort((a, b) => b - a),
    []
  );
  const totals = useMemo(() => inventoryMetrics(workbenchRecords), []);
  const filtered = useMemo(
    () => filterRecords(workbenchRecords, { ...filter, query: deferredQuery }),
    [filter, deferredQuery]
  );
  const records = useMemo(
    () =>
      [...filtered].sort((a, b) =>
        sort === "title"
          ? a.title.localeCompare(b.title, "es")
          : sort === "year"
            ? b.year - a.year || a.code.localeCompare(b.code)
            : b.added.localeCompare(a.added) || a.code.localeCompare(b.code)
      ),
    [filtered, sort]
  );
  const facets = useMemo(
    () =>
      inventoryMetrics(
        filterRecords(workbenchRecords, { ...filter, query: deferredQuery, state: "all" })
      ),
    [filter, deferredQuery]
  );
  const pages = Math.max(1, Math.ceil(records.length / pageSize)),
    current = Math.min(page, pages);
  const rows = records.slice((current - 1) * pageSize, current * pageSize);
  const activeFilters = Object.entries(filter).some(([key, value]) =>
    key === "query" ? !!value : value !== "all"
  );
  function change(patch: Partial<WorkbenchFilter>) {
    setFilter((old) => ({ ...old, ...patch }));
    setPage(1);
  }
  function drill(patch: Partial<WorkbenchFilter>) {
    setFilter({ ...emptyFilter, ...patch });
    setPage(1);
    setView("inventory");
  }
  useEffect(() => {
    if (selected && !drawer.current?.open) drawer.current?.showModal();
  }, [selected]);
  function close() {
    drawer.current?.close();
  }

  return (
    <div className={s.shell}>
      <a className={s.skip} href="#inventario-contenido">
        Saltar al contenido principal
      </a>
      <aside className={s.sidebar}>
        <Link href="/" className={s.brand}>
          <Image
            src="/images/uam-library/biblioteca-uam-logo.png"
            alt="Biblioteca Pablo Antonio Cuadra, UAM"
            width={300}
            height={112}
            priority
          />
        </Link>
        <div className={s.appIdentity}>
          <span>ESPACIO DE TRABAJO</span>
          <strong>Colección de tesis</strong>
        </div>
        <nav aria-label="Espacio de inventario">
          <button
            aria-current={view === "inventory" ? "page" : undefined}
            onClick={() => setView("inventory")}
          >
            <ClipboardList size={19} />
            Inventario<span>{totals.total}</span>
          </button>
          <button
            aria-current={view === "summary" ? "page" : undefined}
            onClick={() => setView("summary")}
          >
            <LayoutDashboard size={19} />
            Resumen
          </button>
          <button
            aria-current={view === "rules" ? "page" : undefined}
            onClick={() => setView("rules")}
          >
            <ShieldCheck size={19} />
            Reglas de trabajo
          </button>
        </nav>
        <div className={s.sidebarFoot}>
          <LockKeyhole size={20} />
          <p>
            <strong>Revisión de diseño</strong>Sin edición ni publicación institucional.
          </p>
        </div>
        <Link className={s.return} href="/">
          <ArrowLeft size={16} />
          Volver al portal
        </Link>
      </aside>
      <div className={s.workspace}>
        <header className={s.topbar}>
          <span>
            Biblioteca <ChevronRight size={14} />
            Tesis
          </span>
          <div className={s.identity}>
            <span className={s.avatar} aria-hidden="true">
              {name.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{name}</strong>
              <small>Acceso bibliotecario validado</small>
            </div>
            <Link href="/perfil" aria-label="Ver mi perfil">
              Mi perfil
            </Link>
          </div>
        </header>
        <div className={s.body} id="inventario-contenido" tabIndex={-1}>
          <div className={s.notice}>
            <span>MUESTRA LOCAL</span>
            <p>
              64 fichas ficticias. Los estados son escenarios de diseño; no representan
              publicaciones ni permisos reales de Biblioteca.
            </p>
          </div>
          <header className={s.pageHeading}>
            <div>
              <p>Biblioteca Pablo Antonio Cuadra</p>
              <h1>
                {view === "inventory"
                  ? "Inventario de tesis"
                  : view === "summary"
                    ? "Una colección, en perspectiva"
                    : "Reglas claras para cada tesis"}
              </h1>
              <span>
                {view === "inventory"
                  ? "Encontrá una ficha y revisá su información sin perder el contexto."
                  : view === "summary"
                    ? "Explorá los registros detrás de cada estado, carrera o pendiente."
                    : "Propuesta para revisar con Biblioteca antes de habilitar la gestión."}
              </span>
            </div>
            {view === "inventory" ? (
              <button className={s.secondary} onClick={() => setView("summary")}>
                <LayoutDashboard size={17} />
                Ver resumen
              </button>
            ) : null}
          </header>

          {view === "inventory" ? (
            <>
              <div className={s.filters}>
                <label className={s.search}>
                  <span>Buscar en el inventario</span>
                  <div>
                    <Search size={18} />
                    <input
                      type="search"
                      value={filter.query}
                      onChange={(e) => change({ query: e.target.value })}
                      placeholder="Título, autoría, código o palabra clave"
                    />
                  </div>
                </label>
                <label>
                  <span>Carrera</span>
                  <select
                    aria-label="Carrera"
                    value={filter.career}
                    onChange={(e) => change({ career: e.target.value })}
                  >
                    <option value="all">Todas las carreras</option>
                    {careers.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Año académico</span>
                  <select
                    aria-label="Año académico"
                    value={filter.year}
                    onChange={(e) => change({ year: e.target.value })}
                  >
                    <option value="all">Todos los años</option>
                    {years.map((x) => (
                      <option key={x} value={x}>
                        {x}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Documento</span>
                  <select
                    aria-label="Documento"
                    value={filter.document}
                    onChange={(e) => change({ document: e.target.value })}
                  >
                    <option value="all">Con y sin PDF</option>
                    <option value="available">Con PDF</option>
                    <option value="missing">Sin PDF</option>
                  </select>
                </label>
              </div>
              <div className={s.tableTools}>
                <div className={s.stateTabs} role="group" aria-label="Filtrar por estado">
                  <button
                    aria-pressed={filter.state === "all"}
                    onClick={() => change({ state: "all" })}
                  >
                    Todos <span>{facets.total}</span>
                  </button>
                  {facets.states.map((x) => (
                    <button
                      key={x.state}
                      aria-pressed={filter.state === x.state}
                      onClick={() => change({ state: x.state })}
                    >
                      {x.state}
                      <span>{x.count}</span>
                    </button>
                  ))}
                </div>
                <label className={s.sort}>
                  <SlidersHorizontal size={16} />
                  <span className="sr-only">Ordenar registros</span>
                  <select
                    aria-label="Ordenar registros"
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="added">Incorporación reciente</option>
                    <option value="title">Título A–Z</option>
                    <option value="year">Año más reciente</option>
                  </select>
                </label>
              </div>
              {activeFilters ? (
                <div className={s.filterFeedback}>
                  <ListFilter size={15} />
                  <span>{records.length} coincidencias en la muestra</span>
                  <button
                    onClick={() => {
                      setFilter(emptyFilter);
                      setPage(1);
                    }}
                  >
                    <RotateCcw size={14} />
                    Limpiar filtros
                  </button>
                </div>
              ) : null}
              <div className={s.tableFrame}>
                <div
                  className={s.tableScroll}
                  tabIndex={0}
                  role="region"
                  aria-label="Tabla de inventario, desplazamiento horizontal disponible"
                >
                  <table className={s.table}>
                    <caption className="sr-only">
                      Inventario ficticio de tesis. Elegí el título para abrir su ficha.
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Registro</th>
                        <th scope="col">Título y autoría</th>
                        <th scope="col">Carrera / año</th>
                        <th scope="col">Estado propuesto</th>
                        <th scope="col">Documento</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.id}>
                          <td>
                            <div className={s.rowCode}>
                              <span className={s.fileIcon}>
                                <FileText size={19} />
                              </span>
                              <span>{row.code}</span>
                            </div>
                          </td>
                          <td>
                            <button className={s.rowTitle} onClick={() => setSelected(row)}>
                              {row.title}
                              <ChevronRight size={15} />
                            </button>
                            <span className={s.author}>{row.authors.join(", ")}</span>
                          </td>
                          <td>
                            <span className={s.career}>{row.career}</span>
                            <small className={s.year}>{row.year}</small>
                          </td>
                          <td>
                            <State value={row.state} />
                          </td>
                          <td>
                            {row.documentRef ? (
                              <span className={s.document}>
                                <FileCheck2 size={16} />
                                PDF de muestra
                              </span>
                            ) : (
                              <span className={s.noDocument}>Sin documento</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {!rows.length ? (
                  <div className={s.empty}>
                    <Search size={28} />
                    <h2>No encontramos esas fichas</h2>
                    <p>Probá con otra palabra o quitá algún filtro.</p>
                    <button
                      className={s.secondary}
                      onClick={() => {
                        setFilter(emptyFilter);
                        setPage(1);
                      }}
                    >
                      Restablecer inventario
                    </button>
                  </div>
                ) : null}
                <div className={s.pagination}>
                  <span aria-live="polite">
                    {records.length
                      ? (current - 1) * pageSize +
                        1 +
                        "–" +
                        Math.min(current * pageSize, records.length)
                      : "0"}{" "}
                    de {records.length} registros
                  </span>
                  <label>
                    Filas
                    <select
                      aria-label="Filas por página"
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setPage(1);
                      }}
                    >
                      <option>12</option>
                      <option>24</option>
                      <option>48</option>
                    </select>
                  </label>
                  <div>
                    <button
                      aria-label="Página anterior"
                      disabled={current === 1}
                      onClick={() => setPage(current - 1)}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <span>
                      {current} / {pages}
                    </span>
                    <button
                      aria-label="Página siguiente"
                      disabled={current >= pages}
                      onClick={() => setPage(current + 1)}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              </div>
              <p className={s.footnote}>
                La muestra conserva los filtros al revisar una ficha o visitar el resumen. No guarda
                cambios en la base institucional.
              </p>
            </>
          ) : null}

          {view === "summary" ? (
            <>
              <div className={s.summaryLead}>
                <div>
                  <span>INVENTARIO DE MUESTRA</span>
                  <strong>{totals.total}</strong>
                  <p>fichas para explorar el flujo de trabajo</p>
                </div>
                <div className={s.summaryStates}>
                  {totals.states.map((x) => (
                    <button key={x.state} onClick={() => drill({ state: x.state })}>
                      <State value={x.state} />
                      <b>{x.count}</b>
                      <ChevronRight size={17} />
                    </button>
                  ))}
                </div>
              </div>
              <div className={s.summaryGrid}>
                <section className={s.panel}>
                  <header>
                    <div>
                      <span>CLASIFICACIÓN ACADÉMICA</span>
                      <h2>Por carrera</h2>
                    </div>
                    <BookOpen size={22} />
                  </header>
                  <ul className={s.bars}>
                    {totals.careers.map((x) => (
                      <li key={x.name}>
                        <button onClick={() => drill({ career: x.name })}>
                          <span>{x.name}</span>
                          <b>{x.count}</b>
                          <i
                            style={{
                              width:
                                (x.count / Math.max(...totals.careers.map((y) => y.count))) * 100 +
                                "%"
                            }}
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
                <section className={s.panel}>
                  <header>
                    <div>
                      <span>COMPLETITUD DE LA FICHA</span>
                      <h2>Para revisar</h2>
                    </div>
                    <ListFilter size={22} />
                  </header>
                  <button className={s.qualityRow} onClick={() => drill({ document: "missing" })}>
                    <span>
                      <FileText size={18} />
                      <span>
                        Sin documento<small>Escenario de ficha pendiente de carga</small>
                      </span>
                    </span>
                    <b>{totals.missing}</b>
                    <ChevronRight size={17} />
                  </button>
                  <button className={s.qualityRow} onClick={() => drill({ state: "En revisión" })}>
                    <span>
                      <ClipboardList size={18} />
                      <span>
                        En revisión<small>Pendientes del circuito de aprobación</small>
                      </span>
                    </span>
                    <b>{totals.review}</b>
                    <ChevronRight size={17} />
                  </button>
                  <div className={s.storage}>
                    <Files size={23} />
                    <div>
                      <strong>{totals.files} PDF compartido</strong>
                      <span>{(totals.bytes / 1024).toFixed(1)} KiB del documento de muestra</span>
                      <p>
                        Varias fichas pueden referenciar el mismo archivo. El almacenamiento no se
                        multiplica por el número de registros.
                      </p>
                    </div>
                  </div>
                  <small className={s.metricNote}>
                    Cálculo sobre fixtures, no consumo ni factura de R2. No se inventan lecturas ni
                    descargas.
                  </small>
                </section>
              </div>
            </>
          ) : null}

          {view === "rules" ? (
            <>
              <div className={s.rulesIntro}>
                <ShieldCheck size={30} />
                <div>
                  <h2>Registrar, revisar y publicar son decisiones distintas.</h2>
                  <p>
                    La API exige permiso de inventario para entrar. Esta entrega permite consultar
                    la muestra, pero no editar ni publicar tesis institucionales.
                  </p>
                </div>
              </div>
              <div className={s.summaryGrid}>
                <section className={s.panel}>
                  <header>
                    <div>
                      <span>PROPUESTA DE CIRCUITO</span>
                      <h2>Del registro a la publicación</h2>
                    </div>
                    <Archive size={22} />
                  </header>
                  <ol className={s.workflow}>
                    {workflow.map((state) => (
                      <li key={state}>
                        <State value={state} />
                        <p>{stateCopy[state]}</p>
                      </li>
                    ))}
                  </ol>
                </section>
                <section className={s.panel}>
                  <header>
                    <div>
                      <span>PROPUESTA POR CONFIRMAR</span>
                      <h2>Permisos separados</h2>
                    </div>
                    <LockKeyhole size={22} />
                  </header>
                  <dl className={s.permissions}>
                    {proposedPermissions.map(([title, text]) => (
                      <div key={title}>
                        <dt>{title}</dt>
                        <dd>{text}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </div>
              <div className={s.ruleFooter}>
                <Check size={19} />
                <p>
                  Biblioteca debe aprobar responsables, campos obligatorios y criterios de
                  publicación. TI debe confirmar cómo el proveedor de identidad entregará los
                  permisos. No se deducirán del nombre, CIF o correo.
                </p>
              </div>
            </>
          ) : null}
        </div>
      </div>
      <dialog
        ref={drawer}
        className={s.drawer}
        aria-labelledby="inventory-drawer-title"
        onClose={() => setSelected(null)}
      >
        {selected ? (
          <>
            <header className={s.drawerHead}>
              <div>
                <small>FICHA DE INVENTARIO</small>
                <strong>{selected.code}</strong>
              </div>
              <button onClick={close} aria-label="Cerrar ficha">
                <X size={21} />
              </button>
            </header>
            <div className={s.drawerBody}>
              <div className={s.drawerNotice}>Ficha ficticia · revisión de diseño</div>
              <State value={selected.state} />
              <h2 id="inventory-drawer-title">{selected.title}</h2>
              <p className={s.drawerAuthor}>{selected.authors.join(", ")}</p>
              <dl className={s.metadata}>
                <div>
                  <dt>Carrera</dt>
                  <dd>{selected.career}</dd>
                </div>
                <div>
                  <dt>Facultad</dt>
                  <dd>{selected.faculty}</dd>
                </div>
                <div>
                  <dt>Año académico</dt>
                  <dd>{selected.year}</dd>
                </div>
                <div>
                  <dt>Incorporación simulada</dt>
                  <dd>{selected.added.split("-").reverse().join("/")}</dd>
                </div>
              </dl>
              <h3>Resumen</h3>
              <p>{selected.abstract}</p>
              <h3>Palabras clave</h3>
              {selected.keywords.length ? (
                <div className={s.keywords}>
                  {selected.keywords.map((k) => (
                    <span key={k}>{k}</span>
                  ))}
                </div>
              ) : (
                <p className={s.noDocument}>Pendientes de completar en este escenario.</p>
              )}
              <section className={s.documentBox}>
                <FileText size={25} />
                <div>
                  <h3>{selected.documentRef ? "Documento de muestra" : "Documento pendiente"}</h3>
                  <p>
                    {selected.documentRef
                      ? "Todas las fichas de muestra comparten el mismo PDF, identificado como ficticio."
                      : "En este escenario todavía no se asoció un documento a la ficha."}
                  </p>
                  {selected.documentRef ? (
                    <a href={"/api/access/theses/" + selected.slug}>
                      Abrir PDF de muestra en R2 <ArrowRight size={16} />
                    </a>
                  ) : null}
                </div>
              </section>
              <section className={s.decision}>
                <h3>Antes de publicar</h3>
                <p>
                  Comprobar metadatos, archivo y autorización. Publicar, editar o retirar no están
                  habilitados en esta entrega.
                </p>
              </section>
            </div>
            <footer className={s.drawerFooter}>
              <span>Tu búsqueda se conserva al cerrar.</span>
              <button className={s.secondary} onClick={close}>
                Volver al inventario
              </button>
            </footer>
          </>
        ) : null}
      </dialog>
    </div>
  );
}

import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  ClipboardList,
  FileText,
  LockKeyhole,
  Search,
  ShieldCheck
} from "lucide-react";
import {
  materialLabels,
  materialTypeSchema,
  type CollectionQuery,
  type InventoryPage
} from "@biblioteca-uam/contracts";
import { collectionSearch } from "@/lib/collection-query";
import s from "./workbench.module.css";

type View = "inventario" | "estadisticas" | "reglas";
const root = "/gestion/tesis";
const labels = {
  inventario: "Inventario",
  estadisticas: "Estadísticas",
  reglas: "Reglas de trabajo"
};
const tabs = [
  { view: "inventario", icon: ClipboardList },
  { view: "estadisticas", icon: BarChart3 },
  { view: "reglas", icon: ShieldCheck }
] as const;

export function CollectionWorkbench({
  name,
  inventory,
  filters,
  view
}: {
  name: string;
  inventory: InventoryPage;
  filters: CollectionQuery;
  view: View;
}) {
  const { records, total, page, pageSize, faculties, years, metrics } = inventory;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const pageHref = (n: number) => root + collectionSearch({ ...filters, page: n });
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
          />
        </Link>
        <div className={s.appIdentity}>
          <span>ESPACIO DE TRABAJO</span>
          <strong>Inventario BiblioUAM</strong>
        </div>
        <nav className={s.collectionNav} aria-label="Espacio de inventario">
          {tabs.map(({ view: tab, icon: Icon }) => (
            <Link
              key={tab}
              href={tab === "inventario" ? root : `${root}?vista=${tab}`}
              aria-current={view === tab ? "page" : undefined}
            >
              <Icon size={19} aria-hidden="true" /> {labels[tab]}
            </Link>
          ))}
        </nav>
        <div className={s.sidebarFoot}>
          <LockKeyhole size={20} aria-hidden="true" />
          <p>
            <strong>Solo personal autorizado</strong>Sin edición ni publicación.
          </p>
        </div>
        <Link className={s.return} href="/bibliouam">
          <ArrowLeft size={16} aria-hidden="true" /> Volver al catálogo
        </Link>
      </aside>
      <div className={s.workspace}>
        <header className={s.topbar}>
          <span>BiblioUAM / {labels[view]}</span>
          <div className={s.identity}>
            <span className={s.avatar} aria-hidden="true">
              {name.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{name}</strong>
              <small>Acceso bibliotecario validado</small>
            </div>
            <Link href="/perfil">Mi perfil</Link>
          </div>
        </header>
        <main className={s.body} id="inventario-contenido" tabIndex={-1}>
          <div className={s.notice}>
            <span>PILOTO LOCAL</span>
            <p>Consulta de solo lectura. Los registros de demostración no se incluyen.</p>
          </div>
          <header className={s.pageHeading}>
            <div>
              <p>Biblioteca Pablo Antonio Cuadra</p>
              <h1>{view === "inventario" ? "Inventario bibliográfico" : labels[view]}</h1>
              <span>
                {view === "inventario"
                  ? "Consultá las fichas publicadas de tesis, libros y revistas."
                  : view === "estadisticas"
                    ? "Cifras del inventario en PostgreSQL, sin datos de muestra."
                    : "Criterios para incorporar materiales al catálogo."}
              </span>
            </div>
            {view === "inventario" ? (
              <Link className={s.secondary} href={`${root}?vista=estadisticas`}>
                <BarChart3 size={17} aria-hidden="true" /> Ver estadísticas
              </Link>
            ) : null}
          </header>

          {view === "inventario" ? (
            <>
              <form
                className={`${s.filters} ${s.collectionFilters}`}
                action={root}
                aria-label="Filtrar inventario"
              >
                <label className={s.search}>
                  <span>Buscar en el inventario</span>
                  <div>
                    <Search size={18} aria-hidden="true" />
                    <input
                      type="search"
                      name="q"
                      defaultValue={filters.q}
                      maxLength={120}
                      placeholder="Título, código o tema"
                    />
                  </div>
                </label>
                <label>
                  <span>Tipo</span>
                  <select name="type" defaultValue={filters.type ?? ""}>
                    <option value="">Todos</option>
                    {materialTypeSchema.options.map((type) => (
                      <option key={type} value={type}>
                        {materialLabels[type]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Área académica</span>
                  <select name="faculty" defaultValue={filters.faculty ?? ""}>
                    <option value="">Todas</option>
                    {faculties.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Año</span>
                  <select name="year" defaultValue={filters.year ?? ""}>
                    <option value="">Todos</option>
                    {years.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <div className={s.collectionControls}>
                  <button className={s.secondary}>Filtrar</button>
                  <Link href={root}>Limpiar</Link>
                </div>
              </form>
              <div className={s.tableFrame}>
                {records.length ? (
                  <div className={s.tableScroll}>
                    <table className={s.table}>
                      <caption className="sr-only">
                        Fichas publicadas del inventario BiblioUAM
                      </caption>
                      <thead>
                        <tr>
                          <th scope="col">Código</th>
                          <th scope="col">Ficha y autoría</th>
                          <th scope="col">Tipo</th>
                          <th scope="col">Área académica</th>
                          <th scope="col">Año</th>
                          <th scope="col">PDF vinculado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {records.map((row) => (
                          <tr key={row.id}>
                            <td>
                              <span className={s.rowCode}>{row.externalId}</span>
                            </td>
                            <td>
                              <Link className={s.rowTitle} href={`/bibliouam/${row.slug}`}>
                                {row.title}
                              </Link>
                              <span className={s.author}>{row.authors.join(", ") || "—"}</span>
                            </td>
                            <td>{materialLabels[row.materialType]}</td>
                            <td>{row.faculty || "—"}</td>
                            <td>{row.year}</td>
                            <td>{row.hasStoredDocument ? "Sí" : "No"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className={s.empty}>
                    <BookOpen size={26} aria-hidden="true" />
                    <h2>
                      {metrics.published
                        ? "No hay fichas que coincidan"
                        : "Todavía no hay fichas publicadas"}
                    </h2>
                    <p>
                      {metrics.published
                        ? "Probá otros filtros o limpiá la búsqueda."
                        : "El tablero mostrará fichas cuando existan metadatos publicados y autorizados."}
                    </p>
                  </div>
                )}
                <nav className={s.pagination} aria-label="Páginas del inventario">
                  <span>
                    {total} {total === 1 ? "ficha" : "fichas"} · Página {page} de {pages}
                  </span>
                  <div>
                    {page > 1 ? <Link href={pageHref(page - 1)}>Anterior</Link> : null}
                    {page < pages ? <Link href={pageHref(page + 1)}>Siguiente</Link> : null}
                  </div>
                </nav>
              </div>
            </>
          ) : null}

          {view === "estadisticas" ? (
            <>
              <div className={s.metricCards}>
                {[
                  [metrics.published + metrics.drafts, "Fichas registradas"],
                  [metrics.published, "Publicadas"],
                  [metrics.drafts, "Borradores"],
                  [metrics.withStoredDocument, "Publicadas con PDF vinculado"]
                ].map(([count, label]) => (
                  <div key={label} className={s.panel}>
                    <span>{label}</span>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
              <div className={s.summaryGrid}>
                <section className={s.panel}>
                  <header>
                    <BookOpen size={20} aria-hidden="true" />
                    <div>
                      <h2>Por tipo de material</h2>
                      <span>Publicadas y borradores</span>
                    </div>
                  </header>
                  <ul className={s.metricList}>
                    {metrics.byType.map(({ type, published, drafts }) => (
                      <li key={type}>
                        <Link href={root + collectionSearch({ page: 1, pageSize, type })}>
                          {materialLabels[type]} <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                        <span>
                          <strong>{published}</strong> publ. · <strong>{drafts}</strong> borr.
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
                <section className={s.panel}>
                  <header>
                    <FileText size={20} aria-hidden="true" />
                    <div>
                      <h2>Cobertura documental</h2>
                      <span>Fichas publicadas</span>
                    </div>
                  </header>
                  <dl className={s.metricList}>
                    <div>
                      <dt>Con PDF vinculado</dt>
                      <dd>{metrics.withStoredDocument}</dd>
                    </div>
                    <div>
                      <dt>Sin PDF vinculado</dt>
                      <dd>{metrics.published - metrics.withStoredDocument}</dd>
                    </div>
                  </dl>
                  <p className={s.metricNote}>
                    No mide el almacenamiento de R2 ni comprueba que cada objeto exista. Una ficha
                    sin PDF vinculado puede tener una fuente externa.
                  </p>
                </section>
                <section className={s.panel}>
                  <header>
                    <BarChart3 size={20} aria-hidden="true" />
                    <div>
                      <h2>Por área académica</h2>
                      <span>Fichas publicadas</span>
                    </div>
                  </header>
                  {metrics.byFaculty.length ? (
                    <ul className={s.metricList}>
                      {metrics.byFaculty.map(({ name: faculty, count }) => (
                        <li key={faculty}>
                          <span>{faculty || "Sin área registrada"}</span>
                          <strong>{count}</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No hay fichas publicadas.</p>
                  )}
                </section>
                <section className={s.panel}>
                  <header>
                    <BarChart3 size={20} aria-hidden="true" />
                    <div>
                      <h2>Por año bibliográfico</h2>
                      <span>Fichas publicadas</span>
                    </div>
                  </header>
                  {metrics.byYear.length ? (
                    <ul className={s.metricList}>
                      {metrics.byYear.map(({ year, count }) => (
                        <li key={year}>
                          <span>{year}</span>
                          <strong>{count}</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No hay fichas publicadas.</p>
                  )}
                </section>
              </div>
            </>
          ) : null}

          {view === "reglas" ? (
            <section className={s.panel}>
              <h2>Clasificar antes de publicar</h2>
              <ol className={s.workflow}>
                <li>
                  <strong>Tesis.</strong> Confirmar autoría, año y área académica; la carrera se
                  registra cuando la fuente la identifica.
                </li>
                <li>
                  <strong>Libro.</strong> Confirmar autoría y edición; conservar editorial e ISBN
                  cuando la fuente los facilite.
                </li>
                <li>
                  <strong>Revista.</strong> Identificar la publicación y, si aplica, su volumen,
                  número e ISSN; no confundir la revista con un artículo.
                </li>
                <li>
                  <strong>Acceso.</strong> Publicar solo metadatos validados y enlazar el documento
                  cuando Biblioteca confirme fuente y derechos. Un PDF privado exige acceso
                  institucional.
                </li>
              </ol>
              <p className={s.metricNote}>
                La consulta ya distingue los tres tipos. La carga, los campos específicos por tipo,
                la revisión y la publicación requieren un flujo aprobado por Biblioteca y TI.
              </p>
            </section>
          ) : null}
        </main>
      </div>
    </div>
  );
}

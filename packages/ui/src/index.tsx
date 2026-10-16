import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes
} from "react";

type Variant = "primary" | "secondary" | "quiet";

function classes(...items: Array<string | undefined | false>): string {
  return items.filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={classes("ui-button", `ui-button--${variant}`, className)} {...props} />;
}

export function UiLink({
  variant = "text",
  className,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: "text" | "button" | "quiet" }) {
  return <a className={classes(`ui-link ui-link--${variant}`, className)} {...props} />;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={classes("ui-input", props.className)} {...props} />;
}

export function SearchInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <Input type="search" enterKeyHint="search" {...props} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={classes("ui-input", props.className)} {...props} />;
}

export function Checkbox({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="ui-checkbox">
      <input type="checkbox" {...props} />
      <span>{label}</span>
    </label>
  );
}

export function Badge({
  children,
  tone = "info"
}: {
  children: ReactNode;
  tone?: "info" | "success" | "warning";
}) {
  return <span className={`ui-badge ui-badge--${tone}`}>{children}</span>;
}

export function Alert({
  title,
  children,
  tone = "info"
}: {
  title: string;
  children: ReactNode;
  tone?: "info" | "warning" | "danger";
}) {
  return (
    <div className={`ui-alert ui-alert--${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <strong>{title}</strong>
      <div>{children}</div>
    </div>
  );
}

export function Dialog({
  open,
  title,
  children,
  onClose
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose?: () => void;
}) {
  if (!open) return null;
  return (
    <dialog className="ui-dialog" open aria-labelledby="dialog-title">
      <div className="ui-dialog__header">
        <h2 id="dialog-title">{title}</h2>
        <Button type="button" variant="quiet" onClick={onClose} aria-label="Cerrar diálogo">
          ×
        </Button>
      </div>
      {children}
    </dialog>
  );
}

export function Drawer(props: Parameters<typeof Dialog>[0]) {
  return <Dialog {...props} />;
}

export function Dropdown({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="ui-dropdown">
      <summary>{label}</summary>
      <div className="ui-dropdown__panel">{children}</div>
    </details>
  );
}

export function Tabs({
  tabs,
  active,
  onSelect
}: {
  tabs: Array<{ id: string; label: string }>;
  active: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="ui-tabs" role="tablist" aria-label="Secciones">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onSelect(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function Accordion({ items }: { items: Array<{ title: string; content: ReactNode }> }) {
  return (
    <div className="ui-accordion">
      {items.map((item) => (
        <details key={item.title}>
          <summary>{item.title}</summary>
          <div className="ui-accordion__body">{item.content}</div>
        </details>
      ))}
    </div>
  );
}

export function Breadcrumb({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav aria-label="Ruta de navegación" className="ui-breadcrumb">
      <ol>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            {item.href ? (
              <a href={item.href}>{item.label}</a>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Pagination({
  page,
  totalPages,
  hrefFor
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Paginación" className="ui-pagination">
      {page > 1 ? <a href={hrefFor(page - 1)}>Anterior</a> : null}
      <span>
        Página {page} de {totalPages}
      </span>
      {page < totalPages ? <a href={hrefFor(page + 1)}>Siguiente</a> : null}
    </nav>
  );
}

export function Toast({ children }: { children: ReactNode }) {
  return (
    <div className="ui-toast" role="status" aria-live="polite">
      {children}
    </div>
  );
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="ui-skeleton" role="status" aria-label="Cargando contenido">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ui-state">
      <span aria-hidden="true">◇</span>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

export function ErrorState({
  title = "No pudimos cargar esta información",
  children
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="ui-state ui-state--error" role="alert">
      <span aria-hidden="true">!</span>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="ui-section-header">
      <div>
        {eyebrow ? <p className="ui-eyebrow">{eyebrow}</p> : null}
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  children
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="ui-page-hero">
      <div className="ui-container ui-page-hero__content">
        <span className="ui-page-hero__spine" aria-hidden="true" />
        {eyebrow ? <p className="ui-eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        <p>{description}</p>
        {children}
      </div>
    </section>
  );
}

type CardProps = {
  eyebrow?: string;
  title: string;
  description: string;
  href?: string;
  meta?: ReactNode;
};

function ContentCard({ eyebrow, title, description, href, meta }: CardProps) {
  const body = (
    <>
      {eyebrow ? <p className="ui-card__eyebrow">{eyebrow}</p> : null}
      <h3>{title}</h3>
      <p>{description}</p>
      {meta ? <div className="ui-card__meta">{meta}</div> : null}
    </>
  );
  return href ? (
    <a className="ui-card" href={href}>
      {body}
      <span className="ui-card__arrow" aria-hidden="true">
        →
      </span>
    </a>
  ) : (
    <article className="ui-card">{body}</article>
  );
}

export const ServiceCard = ContentCard;
export const ResourceCard = ContentCard;
export const ThesisCard = ContentCard;
export const NewsCard = ContentCard;
export const EventCard = ContentCard;

export function AppHeader({
  brand,
  navigation,
  actions
}: {
  brand: ReactNode;
  navigation: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="ui-app-header">
      <div className="ui-container ui-app-header__inner">
        <div className="ui-app-header__brand">{brand}</div>
        {navigation}
        <div className="ui-app-header__actions">{actions}</div>
      </div>
    </header>
  );
}

export function MobileNavigation({ children }: { children: ReactNode }) {
  return (
    <nav className="ui-mobile-navigation" aria-label="Navegación móvil">
      {children}
    </nav>
  );
}

export function AppFooter({ children }: { children: ReactNode }) {
  return (
    <footer className="ui-app-footer">
      <div className="ui-container">{children}</div>
    </footer>
  );
}

export function Surface({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={classes("ui-surface", className)} {...props} />;
}

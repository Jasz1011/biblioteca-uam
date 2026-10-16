import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import styles from "./page-shell.module.css";

export type PageLink = {
  label: string;
  href: string;
  external?: boolean;
};

export type PageImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

function LinkedLabel({ link, className }: { link: PageLink; className?: string | undefined }) {
  if (link.external) {
    return (
      <a className={className} href={link.href} target="_blank" rel="noopener noreferrer">
        <span>
          {link.label}
          <span className="sr-only"> (se abre en una pestaña nueva)</span>
        </span>
        <ExternalLink aria-hidden="true" />
      </a>
    );
  }

  return (
    <Link className={className} href={link.href}>
      <span>{link.label}</span>
      <ArrowRight aria-hidden="true" />
    </Link>
  );
}

export function PageShell({
  eyebrow,
  title,
  description,
  image,
  sectionLabel = "En esta sección",
  sectionLinks,
  variant = "default",
  children
}: {
  eyebrow?: string;
  title: string;
  description: string;
  image?: PageImage;
  sectionLabel?: string;
  sectionLinks?: readonly PageLink[];
  variant?: "default" | "directory" | "article" | "policy";
  children: ReactNode;
}) {
  const hasIndex = Boolean(sectionLinks?.length);

  return (
    <div className={styles.page} data-variant={variant}>
      <header className={styles.hero}>
        <div className={`site-container ${styles.heroInner}`}>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <nav className={styles.breadcrumb} aria-label="Migas de pan">
                <Link href="/">Inicio</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{title}</span>
              </nav>

              {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
              <h1>{title}</h1>
              <p className={styles.description}>{description}</p>
              <span className={styles.titleRule} aria-hidden="true" />
            </div>

            {image ? (
              <figure className={styles.heroImage}>
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes="(max-width: 850px) calc(100vw - 2.5rem), 38vw"
                />
                {image.caption ? <figcaption>{image.caption}</figcaption> : null}
              </figure>
            ) : hasIndex ? (
              <nav className={styles.sectionIndex} aria-label={sectionLabel}>
                <span>{sectionLabel}</span>
                <ul>
                  {sectionLinks?.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <LinkedLabel link={link} />
                    </li>
                  ))}
                </ul>
              </nav>
            ) : (
              <div className={styles.catalogueMark} aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            )}
          </div>

          {image && hasIndex ? (
            <nav className={styles.sectionTabs} aria-label={sectionLabel}>
              <span>{sectionLabel}</span>
              <ul>
                {sectionLinks?.map((link) => (
                  <li key={`${link.href}-${link.label}`}>
                    <LinkedLabel link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </header>

      <div className={`site-container ${styles.content}`}>{children}</div>
    </div>
  );
}

export function PageSection({
  eyebrow,
  title,
  description,
  id,
  children
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.section} {...(id ? { id } : {})}>
      <header className={styles.sectionHeader}>
        {eyebrow ? <p>{eyebrow}</p> : null}
        <h2>{title}</h2>
        {description ? <span>{description}</span> : null}
      </header>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}

export type LedgerItem = {
  title: string;
  description: string;
  meta?: string;
  href?: string;
  action?: string;
  external?: boolean;
};

export function LinkLedger({ items, label }: { items: readonly LedgerItem[]; label: string }) {
  return (
    <ul className={styles.ledger} aria-label={label}>
      {items.map((item) => (
        <li key={`${item.title}-${item.href ?? item.meta ?? "item"}`}>
          {item.meta ? <span className={styles.ledgerMeta}>{item.meta}</span> : null}
          <div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
          {item.href ? (
            <LinkedLabel
              className={styles.ledgerAction}
              link={{
                label: item.action ?? "Conocé más",
                href: item.href,
                ...(item.external ? { external: true } : {})
              }}
            />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function Gateway({
  eyebrow,
  title,
  description,
  primary,
  secondary
}: {
  eyebrow?: string;
  title: string;
  description: string;
  primary: PageLink;
  secondary?: PageLink;
}) {
  return (
    <section className={styles.gateway}>
      <div>
        {eyebrow ? <p>{eyebrow}</p> : null}
        <h2>{title}</h2>
      </div>
      <div className={styles.gatewayCopy}>
        <p>{description}</p>
        <div className={styles.actions}>
          <LinkedLabel className={styles.primaryAction} link={primary} />
          {secondary ? <LinkedLabel className={styles.secondaryAction} link={secondary} /> : null}
        </div>
      </div>
    </section>
  );
}

export function ReadingColumns({ children }: { children: ReactNode }) {
  return <div className={styles.readingColumns}>{children}</div>;
}

export function QuestionList({
  items,
  label
}: {
  items: readonly { question: string; answer: string; anchorId?: string }[];
  label: string;
}) {
  return (
    <ul className={styles.questions} aria-label={label}>
      {items.map((item) => (
        <li key={item.question} {...(item.anchorId ? { id: item.anchorId } : {})}>
          <details>
            <summary>
              <span>{item.question}</span>
              <span className={styles.questionToggle} aria-hidden="true" />
            </summary>
            <p>{item.answer}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}

export function ReadingBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className={styles.readingBlock}>
      <h2>{title}</h2>
      <div>{children}</div>
    </article>
  );
}

export function Article({ children }: { children: ReactNode }) {
  return <article className={styles.article}>{children}</article>;
}

export function PageNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className={styles.note}>
      <strong>{title}</strong>
      <div>{children}</div>
    </aside>
  );
}

export function EmptyShelf({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.empty} aria-live="polite">
      <span aria-hidden="true" />
      <div>
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
    </section>
  );
}

export { styles as pageStyles };

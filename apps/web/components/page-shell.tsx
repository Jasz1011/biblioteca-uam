import type { ReactNode } from "react";
import { Breadcrumb, PageHero } from "@biblioteca-uam/ui";

export function PageShell({
  eyebrow,
  title,
  description,
  children
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHero {...(eyebrow ? { eyebrow } : {})} title={title} description={description} />
      <div className="site-container page-content page-shell">
        <Breadcrumb items={[{ label: "Inicio", href: "/" }, { label: title }]} />
        <div className="page-shell__content">{children}</div>
      </div>
    </>
  );
}

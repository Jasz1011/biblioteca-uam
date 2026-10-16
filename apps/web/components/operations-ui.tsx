import Link from "next/link";
import { ArrowRight, Database } from "lucide-react";
import { operationsDataDisclosure, type OperationsDataMode } from "@/lib/operations";

export function OperationsPageHeader({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: { href: string; label: string };
}) {
  return (
    <header className="operations-page-header">
      <div>
        <p className="operations-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action ? (
        <Link className="operations-text-link" href={action.href}>
          {action.label} <ArrowRight aria-hidden="true" />
        </Link>
      ) : null}
    </header>
  );
}

export function DemoDataNotice({
  mode,
  generatedAt,
  detail
}: {
  mode: OperationsDataMode;
  generatedAt: string;
  detail?: string;
}) {
  const disclosure = operationsDataDisclosure(mode);
  return (
    <aside
      className={`operations-data-notice${disclosure.isDemo ? " operations-data-notice--demo" : ""}`}
    >
      <Database aria-hidden="true" />
      <div>
        <strong>{disclosure.label}</strong>
        <p>{detail ?? disclosure.detail}</p>
      </div>
      <time dateTime={generatedAt}>
        Actualizado{" "}
        {new Intl.DateTimeFormat("es-NI", {
          hour: "numeric",
          minute: "2-digit",
          timeZone: "America/Managua"
        }).format(new Date(generatedAt))}
      </time>
    </aside>
  );
}

export function OperationsEmpty({ children }: { children: React.ReactNode }) {
  return <p className="operations-empty">{children}</p>;
}

export function OperationsStatus({
  tone,
  children
}: {
  tone: "success" | "warning" | "danger" | "neutral";
  children: React.ReactNode;
}) {
  return <span className={`operations-status operations-status--${tone}`}>{children}</span>;
}

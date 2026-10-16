"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpenText,
  ClipboardList,
  History,
  LayoutDashboard,
  LogOut,
  MonitorSmartphone,
  ScanLine
} from "lucide-react";

const operationalNavigation = [
  { label: "Resumen", href: "/admin", icon: LayoutDashboard },
  { label: "Recepción y visitas", href: "/admin/visitas", icon: ScanLine },
  { label: "Actividad digital", href: "/admin/actividad-digital", icon: Activity },
  { label: "Solicitudes Koha", href: "/admin/solicitudes", icon: ClipboardList },
  { label: "Dispositivos", href: "/admin/dispositivos", icon: MonitorSmartphone }
] as const;

const sharedNavigation = [{ label: "Auditoría", href: "/admin/auditoria", icon: History }] as const;

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNavigation({ roles }: { roles: string[] }) {
  const pathname = usePathname();
  const navigation = [
    ...(roles.includes("library_operator") ? operationalNavigation : []),
    ...(roles.includes("content_editor")
      ? [{ label: "Editorial", href: "/admin/editorial", icon: BookOpenText }]
      : []),
    ...sharedNavigation
  ];

  return (
    <aside className="operations-sidebar">
      <Link className="operations-brand" href="/admin" aria-label="Centro de Operaciones, inicio">
        <Image
          src="/images/uam-library/biblioteca-uam-logo.png"
          alt="Biblioteca Pablo Antonio Cuadra, UAM"
          width={300}
          height={112}
          priority
        />
        <span>Centro de Operaciones</span>
      </Link>

      <nav className="operations-navigation" aria-label="Centro de Operaciones">
        {navigation.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent(pathname, href) ? "page" : undefined}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      <div className="operations-sidebar__footer">
        <p>Biblioteca Pablo Antonio Cuadra</p>
        <a href="/api/auth/logout">
          <LogOut aria-hidden="true" /> Cerrar sesión
        </a>
      </div>
    </aside>
  );
}

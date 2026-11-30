"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Preserve the public chrome; the isolated local workbench has its own navigation. */
export function PortalOnly({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/gestion/tesis") ? null : children;
}

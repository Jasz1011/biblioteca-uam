import { inventoryEnabled } from "@/lib/inventory-access";

export function editorialEnabled(host: string) {
  return inventoryEnabled(host) && process.env.BIBLIOUAM_EDITORIAL_ENABLED === "true";
}

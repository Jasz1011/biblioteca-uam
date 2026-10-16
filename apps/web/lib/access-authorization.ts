export type AccessFailureState = "sesion-expirada" | "sin-permiso" | "servicio-no-disponible";

export function accessFailureState(status: number): AccessFailureState | null {
  if (status === 401) return "sesion-expirada";
  if (status === 403) return "sin-permiso";
  if (status < 200 || status >= 300) return "servicio-no-disponible";
  return null;
}

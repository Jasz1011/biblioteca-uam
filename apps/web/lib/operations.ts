export type OperationsDataMode = "development-seed" | "live" | "mixed";

export function operationsDataDisclosure(mode: OperationsDataMode): {
  label: string;
  detail: string;
  isDemo: boolean;
} {
  if (mode === "live") {
    return {
      label: "Datos institucionales",
      detail: "Información obtenida de servicios institucionales configurados.",
      isDemo: false
    };
  }

  if (mode === "mixed") {
    return {
      label: "Datos mixtos de demostración",
      detail:
        "La vista combina fuentes configuradas y registros sintéticos; los elementos demo no representan personas ni actividad real.",
      isDemo: true
    };
  }

  return {
    label: "Datos de demostración",
    detail:
      "Registros sintéticos para validar el diseño; no representan personas ni actividad real.",
    isDemo: true
  };
}

export interface OperationsEnvelope<T> {
  meta: {
    dataMode: OperationsDataMode;
    generatedAt: string;
  };
  data: T;
}

export interface Visit {
  id: string;
  displayLabel: string;
  kioskName: string;
  method: "OCR" | "MANUAL";
  result: "VERIFIED" | "MANUAL_REVIEW" | "REJECTED";
  occurredAt: string;
}

export interface DigitalAccessEvent {
  id: string;
  displayLabel: string;
  kind: "LOGIN_SUCCESS" | "ACCESS_INITIATED";
  destinationLabel: string;
  destinationCategory: string;
  outcome: "SUCCESS" | "REDIRECTED" | "UNAVAILABLE";
  occurredAt: string;
}

export interface KioskDevice {
  id: string;
  code: string;
  name: string;
  location: string;
  status: "ONLINE" | "ATTENTION" | "OFFLINE";
  lastSeenAt: string | null;
}

export interface OperationsOverview {
  metrics: {
    visitsToday: number;
    portalSessionsToday: number;
    accessIntentsToday: number;
    pendingCirculationRequests: number | null;
  };
  recentVisits: Visit[];
  recentDigitalAccess: DigitalAccessEvent[];
  requestSummary: {
    pending: number | null;
    approved: number | null;
    rejected: number | null;
  };
  kioskSummary: {
    online: number;
    attention: number;
    offline: number;
    total: number;
  };
}

export interface VisitsData {
  items: Visit[];
  total: number;
  page: number;
  pageSize: number;
  summary: {
    today: number;
    verified: number;
    manualReview: number;
  };
}

export interface DigitalAccessData {
  items: DigitalAccessEvent[];
  total: number;
  page: number;
  pageSize: number;
  summary: {
    sessionsToday: number;
    accessIntentsToday: number;
  };
}

export interface CirculationRequestsData {
  items: never[];
  total: number;
  summary: {
    pending: null;
    approved: null;
    rejected: null;
  };
  integrationStatus: {
    code: "not-configured" | "development-seed" | "connected";
    label: string;
  };
}

export interface KiosksData {
  items: KioskDevice[];
  total: number;
  summary: {
    online: number;
    attention: number;
    offline: number;
    total: number;
  };
}

const dateTimeFormatter = new Intl.DateTimeFormat("es-NI", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Managua"
});

const timeFormatter = new Intl.DateTimeFormat("es-NI", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Managua"
});

export function formatOperationsDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value));
}

export function formatOperationsTime(value: string): string {
  return timeFormatter.format(new Date(value));
}

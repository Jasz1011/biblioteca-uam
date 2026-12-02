export const facultyIdentities = {
  ingenieria: {
    id: "ingenieria",
    logo: "/images/facultades/ingenieria.svg",
    accent: "#fd6201",
    ink: "#963900",
    paper: "#fff5ed"
  },
  administracion: {
    id: "administracion",
    logo: "/images/facultades/administracion.svg",
    accent: "#c09b40",
    ink: "#755b16",
    paper: "#faf7ed"
  },
  medicina: {
    id: "medicina",
    logo: "/images/facultades/medicina.svg",
    accent: "#82b51b",
    ink: "#47670b",
    paper: "#f4f8eb"
  },
  derecho: {
    id: "derecho",
    logo: "/images/facultades/derecho.svg",
    accent: "#06244a",
    ink: "#06244a",
    paper: "#eff3f8"
  },
  marketing: {
    id: "marketing",
    logo: "/images/facultades/marketing.svg",
    accent: "#ae091f",
    ink: "#95091b",
    paper: "#fcf1f2"
  },
  odontologia: {
    id: "odontologia",
    logo: "/images/facultades/odontologia.svg",
    accent: "#8f6b91",
    ink: "#745076",
    paper: "#f8f1f8"
  },
  biblioteca: { id: "biblioteca", logo: null, accent: "#008e9b", ink: "#005a64", paper: "#edf7f6" }
} as const;
export type FacultyIdentity = (typeof facultyIdentities)[keyof typeof facultyIdentities];

// Explicit presentation aliases only. Never rewrite academic metadata or infer a faculty
// from title, keywords or career. Unconfirmed units keep the neutral Library identity.
const aliases: Record<string, keyof typeof facultyIdentities> = {
  ingenieria: "ingenieria",
  "ingenieria y arquitectura": "ingenieria",
  "ciencias economicas y administrativas": "administracion",
  "ciencias administrativas": "administracion",
  "ciencias administrativas y economicas": "administracion",
  "ciencias medicas": "medicina",
  medicina: "medicina",
  "ciencias juridicas": "derecho",
  derecho: "derecho",
  derechos: "derecho",
  marketing: "marketing",
  // Shared mark with Communication, explicitly confirmed by the responsible user.
  "humanidades y comunicacion": "marketing",
  odontologia: "odontologia"
};
export function getFacultyIdentity(faculty: string): FacultyIdentity {
  const key = faculty
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .trim()
    .replace(/^facultad(?: de)?\s+/, "")
    .replace(/\s+/g, " ");
  return facultyIdentities[aliases[key] ?? "biblioteca"];
}

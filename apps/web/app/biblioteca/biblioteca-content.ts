// Textos institucionales publicados en https://biblioteca.uam.edu.ni/nosotros/.
export const libraryMission =
  "Facilitar acceso, conservación y difusión de información científica para colaborar en los procesos de creación y preservación del conocimiento, aprendizaje, docencia, investigación y formación continua a fin de contribuir a la consecución de los objetivos de la UAM.";

export const libraryVision =
  "La Biblioteca pretende brindar a nuestros usuarios de esta casa de estudios información de calidad que responda a las exigencias del pensum académico además de facilitarles un ambiente de confort en espacios disponibles que les ayuden en el estudio individual y grupal y que además cuente con servicios de tecnología que los ayuden en la construcción de sus aprendizajes.";

export const libraryTeam = [
  {
    id: "julieth",
    name: "Lic. Julieth López",
    role: "Responsable de Biblioteca",
    extension: "5311",
    email: "julieth.lopez@uam.edu.ni",
    education: "Licenciatura en Gestión de la Información",
    studies: "Maestría en Educación Virtual"
  },
  {
    id: "mayerling",
    name: "Lic. Mayerling Baquedano",
    role: "Analista Documental",
    extension: "5443",
    email: "Mayerling.baquedano@uam.edu.ni",
    education: "Licenciada en Gestión de la Información",
    studies: "Licenciatura en contabilidad pública y finanzas (5to año-culminación de grado)"
  },
  {
    id: "lesli",
    name: "Ing. Lesli Artola",
    role: "Oficial de Sistemas",
    extension: "5003",
    email: "Lesli.artola@uam.edu.ni",
    education: "Ingeniera en Sistemas de la Información",
    studies: "Maestría en Inteligencia de Negocios y Análisis de datos."
  }
] as const;

export type LibraryTeamMember = (typeof libraryTeam)[number];

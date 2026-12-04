// Links and official thumbnails from the public news archive of Biblioteca UAM, not local editorial records.
export const officialNews = [
  {
    id: "digitalia-capacitacion",
    title:
      "Docentes y personal de UAM reciben capacitación sobre la Base de Datos Digitalia Hispánica",
    href: "https://uam.edu.ni/docentes-y-personal-de-uam-reciben-capacitacion-sobre-la-base-de-datos-digitalia-hispanica/",
    image: "/images/uam-library/noticias/digitalia-capacitacion.jpg",
    imageWidth: 472,
    imageHeight: 435,
    imageAlt: "Docentes y personal de UAM durante la capacitación sobre Digitalia Hispánica"
  },
  {
    id: "club-minjuve",
    title:
      "Club de Lectura UAM participa en presentación del concurso de Poemas y Ensayos promovido por MINJUVE",
    href: "https://uam.edu.ni/club-de-lectura-uam-participa-en-presentacion-del-concurso-de-poemas-y-ensayos-promovido-por-el-minjuve/",
    image: "/images/uam-library/noticias/club-minjuve.jpg",
    imageWidth: 947,
    imageHeight: 658,
    imageAlt:
      "Integrantes del Club de Lectura UAM en la presentación del concurso de poemas y ensayos"
  },
  {
    id: "taller-bases-docentes",
    title: "UAM desarrolla taller virtual sobre el uso eficiente de bases de datos para docentes",
    href: "https://uam.edu.ni/uam-desarrolla-taller-virtual-sobre-el-uso-eficiente-de-bases-de-datos-para-docentes/",
    image: "/images/uam-library/noticias/taller-bases-docentes.jpg",
    imageWidth: 1048,
    imageHeight: 556,
    imageAlt: "Sesión del taller virtual sobre el uso eficiente de bases de datos para docentes UAM"
  },
  {
    id: "club-primer-libro",
    title: "Fundador del Club de Lectura UAM publica su primer libro",
    href: "https://uam.edu.ni/fundador-del-club-de-lectura-uam-publica-su-primer-libro/",
    image: "/images/uam-library/noticias/club-primer-libro.jpg",
    imageWidth: 515,
    imageHeight: 275,
    imageAlt: "Publicación del primer libro del fundador del Club de Lectura UAM"
  },
  {
    id: "normas-apa-estudiantes",
    title: "UAM refuerza el dominio de Normas APA en sus estudiantes",
    href: "https://uam.edu.ni/uam-refuerza-el-dominio-de-normas-apa-en-sus-estudiantes/",
    image: "/images/uam-library/noticias/normas-apa-estudiantes.jpg",
    imageWidth: 447,
    imageHeight: 300,
    imageAlt: "Estudiantes de la UAM en jornada formativa sobre Normas APA"
  }
] as const;

export type OfficialNewsItem = (typeof officialNews)[number];

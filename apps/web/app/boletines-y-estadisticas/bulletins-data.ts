import { officialLibraryUrl } from "@/lib/official-content";

const archiveUrl = `${officialLibraryUrl}boletines-y-estadisticas/`;

export type BulletinIssue = {
  id: string;
  title: string;
  year: 2022 | 2023 | 2024;
  periodLabel: string;
  cover: string;
  coverWidth: number;
  coverHeight: number;
  pdfUrl?: string;
  pdfSizeLabel?: string;
  sourceUrl: string;
};

export type MonthlyStatistic = {
  id: string;
  month: string;
  shortMonth: string;
  year: 2025 | 2026;
  semesterLabel: string;
  image: string;
  width: number;
  height: number;
  sourceUrl: string;
};

// Orden cronológico inverso (más recientes primero) o filtrable por año.
// Los períodos reflejan literalmente las portadas oficiales de https://biblioteca.uam.edu.ni/boletines-y-estadisticas/.
export const bulletinIssues: readonly BulletinIssue[] = [
  {
    id: "2024-t3",
    title: "III trimestre 2024",
    year: 2024,
    periodLabel: "Trimestral",
    cover: "/images/uam-library/boletines/2024-s2.jpg",
    coverWidth: 772,
    coverHeight: 642,
    sourceUrl: `${archiveUrl}#section-65349ac-9`
  },
  {
    id: "2024-t2",
    title: "II trimestre 2024",
    year: 2024,
    periodLabel: "Trimestral",
    cover: "/images/uam-library/boletines/2024-s1.jpg",
    coverWidth: 771,
    coverHeight: 642,
    pdfUrl: `${officialLibraryUrl}wp-content/uploads/2024/10/BOLETIN-SEGUNDO-TRIMESTRE.pdf`,
    pdfSizeLabel: "76.4 MB",
    sourceUrl: `${archiveUrl}#section-65349ac-8`
  },
  {
    id: "2024-t1",
    title: "I trimestre 2024",
    year: 2024,
    periodLabel: "Trimestral",
    cover: "/images/uam-library/boletines/2024-t1.jpg",
    coverWidth: 772,
    coverHeight: 642,
    pdfUrl: `${officialLibraryUrl}wp-content/uploads/2024/10/BOLETIN-I-trimestre-2024.pdf`,
    pdfSizeLabel: "36.8 MB",
    sourceUrl: `${archiveUrl}#section-65349ac-7`
  },
  {
    id: "2023-t4",
    title: "IV trimestre 2023",
    year: 2023,
    periodLabel: "Trimestral",
    cover: "/images/uam-library/boletines/2023-t4.jpg",
    coverWidth: 770,
    coverHeight: 642,
    pdfUrl: `${officialLibraryUrl}wp-content/uploads/2024/11/BvI-TRIMESTRE-2023.pdf`,
    pdfSizeLabel: "40.8 MB",
    sourceUrl: `${archiveUrl}#section-65349ac-6`
  },
  {
    id: "2023-t3",
    title: "III trimestre 2023",
    year: 2023,
    periodLabel: "Trimestral",
    cover: "/images/uam-library/boletines/2023-t3.jpg",
    coverWidth: 770,
    coverHeight: 642,
    pdfUrl: `${officialLibraryUrl}wp-content/uploads/2024/11/BIII-TRIMESTRE-2023.pdf`,
    pdfSizeLabel: "53.1 MB",
    sourceUrl: `${archiveUrl}#section-65349ac-5`
  },
  {
    id: "2023-t2",
    title: "II trimestre 2023",
    year: 2023,
    periodLabel: "Trimestral",
    cover: "/images/uam-library/boletines/2023-t2.jpg",
    coverWidth: 770,
    coverHeight: 642,
    pdfUrl: `${officialLibraryUrl}wp-content/uploads/2024/11/BII-TRIMESTRE-2023.pdf`,
    pdfSizeLabel: "42.3 MB",
    sourceUrl: `${archiveUrl}#section-65349ac-4`
  },
  {
    id: "2023-t1",
    title: "I trimestre 2023",
    year: 2023,
    periodLabel: "Trimestral",
    cover: "/images/uam-library/boletines/2023-t1.jpg",
    coverWidth: 770,
    coverHeight: 642,
    pdfUrl: `${officialLibraryUrl}wp-content/uploads/2024/11/B1-TRIMESTRE-2023.pdf`,
    pdfSizeLabel: "52.5 MB",
    sourceUrl: `${archiveUrl}#section-65349ac-3`
  },
  {
    id: "2022-s2",
    title: "II semestre 2022",
    year: 2022,
    periodLabel: "Semestral",
    cover: "/images/uam-library/boletines/2022-s2.jpg",
    coverWidth: 770,
    coverHeight: 642,
    pdfUrl: `${officialLibraryUrl}wp-content/uploads/2024/11/2022-BOLETIN-SEMESTRAL-II.pdf`,
    pdfSizeLabel: "65.6 MB",
    sourceUrl: `${archiveUrl}#section-65349ac-2`
  },
  {
    id: "2022-s1",
    title: "I semestre 2022",
    year: 2022,
    periodLabel: "Semestral",
    cover: "/images/uam-library/boletines/2022-s1.jpg",
    coverWidth: 770,
    coverHeight: 642,
    pdfUrl: `${officialLibraryUrl}wp-content/uploads/2024/11/2022-BOLETIN-SEMESTRAL-I-2.pdf`,
    pdfSizeLabel: "40.5 MB",
    sourceUrl: `${archiveUrl}#section-65349ac-1`
  }
] as const;

export const monthlyStatistics: readonly MonthlyStatistic[] = [
  {
    id: "2026-01",
    month: "Enero",
    shortMonth: "Ene",
    year: 2026,
    semesterLabel: "I semestre 2026",
    image: "/images/uam-library/estadisticas/01-enero.jpg",
    width: 1400,
    height: 2269,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/08/INFOGRAFIA-BIBLIOTECA_ENERO-2026.jpg`
  },
  {
    id: "2026-02",
    month: "Febrero",
    shortMonth: "Feb",
    year: 2026,
    semesterLabel: "I semestre 2026",
    image: "/images/uam-library/estadisticas/02-febrero.jpg",
    width: 1400,
    height: 2269,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/08/INFOGRAFIA-BIBLIOTECA_FEBRERO-2026.jpg`
  },
  {
    id: "2026-03",
    month: "Marzo",
    shortMonth: "Mar",
    year: 2026,
    semesterLabel: "I semestre 2026",
    image: "/images/uam-library/estadisticas/03-marzo.jpg",
    width: 1400,
    height: 2269,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/08/INFOGRAFIA-BIBLIOTECA_MARZO-2026.jpg`
  },
  {
    id: "2026-04",
    month: "Abril",
    shortMonth: "Abr",
    year: 2026,
    semesterLabel: "I semestre 2026",
    image: "/images/uam-library/estadisticas/04-abril.jpg",
    width: 1400,
    height: 2529,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/08/INFOGRAFIA-BIBLIOTECA_ABRIL-2026-scaled.jpg`
  },
  {
    id: "2026-05",
    month: "Mayo",
    shortMonth: "May",
    year: 2026,
    semesterLabel: "I semestre 2026",
    image: "/images/uam-library/estadisticas/05-mayo.jpg",
    width: 1400,
    height: 2269,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/08/INFOGRAFIA-BIBLIOTECA_MAYO.jpg`
  },
  {
    id: "2026-06",
    month: "Junio",
    shortMonth: "Jun",
    year: 2026,
    semesterLabel: "I semestre 2026",
    image: "/images/uam-library/estadisticas/06-junio.jpg",
    width: 1400,
    height: 2269,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/08/INFOGRAFIA-BIBLIOTECA_JUNIO-2026.jpg`
  },
  {
    id: "2025-07",
    month: "Julio",
    shortMonth: "Jul",
    year: 2025,
    semesterLabel: "II semestre 2025",
    image: "/images/uam-library/estadisticas/07-julio.jpg",
    width: 1400,
    height: 1989,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/05/INFOGRAFIA-BIBLIOTECA-07.jpg`
  },
  {
    id: "2025-08",
    month: "Agosto",
    shortMonth: "Ago",
    year: 2025,
    semesterLabel: "II semestre 2025",
    image: "/images/uam-library/estadisticas/08-agosto.jpg",
    width: 1400,
    height: 1989,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/05/INFOGRAFIA-BIBLIOTECA-08.jpg`
  },
  {
    id: "2025-09",
    month: "Septiembre",
    shortMonth: "Sep",
    year: 2025,
    semesterLabel: "II semestre 2025",
    image: "/images/uam-library/estadisticas/09-septiembre.jpg",
    width: 1400,
    height: 1989,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/05/INFOGRAFIA-BIBLIOTECA-09.jpg`
  },
  {
    id: "2025-10",
    month: "Octubre",
    shortMonth: "Oct",
    year: 2025,
    semesterLabel: "II semestre 2025",
    image: "/images/uam-library/estadisticas/10-octubre.jpg",
    width: 1400,
    height: 1989,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/05/INFOGRAFIA-BIBLIOTECA-10.jpg`
  },
  {
    id: "2025-11",
    month: "Noviembre",
    shortMonth: "Nov",
    year: 2025,
    semesterLabel: "II semestre 2025",
    image: "/images/uam-library/estadisticas/11-noviembre.jpg",
    width: 1400,
    height: 1989,
    sourceUrl: `${officialLibraryUrl}wp-content/uploads/2026/05/INFOGRAFIA-BIBLIOTECA-11.jpg`
  }
] as const;

export const officialBulletinsArchiveUrl = archiveUrl;

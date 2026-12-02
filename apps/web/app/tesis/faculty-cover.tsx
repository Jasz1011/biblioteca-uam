import Image from "next/image";
import type { CSSProperties } from "react";
import { getFacultyIdentity } from "@/lib/faculty-identity";
import { materialLabels, type MaterialType } from "@biblioteca-uam/contracts";
import styles from "./theses.module.css";

/** Original approved book: only faculty color and the adjacent mark change. */
export function FacultyCover({
  faculty,
  year,
  materialType = "THESIS",
  large = false
}: {
  faculty: string;
  year: number;
  materialType?: MaterialType | undefined;
  large?: boolean;
}) {
  const identity = getFacultyIdentity(faculty);
  const label = materialLabels[materialType].toUpperCase();
  const theme = {
    "--cover-color": identity.accent,
    "--cover-text": ["ingenieria", "administracion", "medicina"].includes(identity.id)
      ? "#15343b"
      : "#effafa"
  } as CSSProperties;
  const logo = identity.logo ? (
    <Image
      className={large ? styles.facultyMark + " " + styles.detailFacultyMark : styles.facultyMark}
      src={identity.logo}
      alt=""
      width={large ? 160 : 48}
      height={large ? 160 : 48}
      loading="eager"
      unoptimized
    />
  ) : null;
  if (large)
    return (
      <div
        className={styles.detailCover}
        style={theme}
        data-faculty={identity.id}
        aria-hidden="true"
      >
        <span>{materialType === "THESIS" ? "TRABAJO DE GRADO" : "COLECCIÓN BIBLIOUAM"}</span>
        <strong>{label}</strong>
        {logo}
        <i />
        <small>{year}</small>
      </div>
    );
  return (
    <span className={styles.cover} style={theme} data-faculty={identity.id} aria-hidden="true">
      <span className={styles.coverSeal}>
        <span>{label}</span>
        {logo}
      </span>
      <span className={styles.coverLines} />
      <span className={styles.coverYear}>{year}</span>
    </span>
  );
}

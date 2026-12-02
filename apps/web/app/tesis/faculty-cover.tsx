import Image from "next/image";
import type { CSSProperties } from "react";
import { getFacultyIdentity } from "@/lib/faculty-identity";
import styles from "./theses.module.css";

/** Original approved book: only faculty color and the adjacent mark change. */
export function FacultyCover({
  faculty,
  year,
  large = false
}: {
  faculty: string;
  year: number;
  large?: boolean;
}) {
  const identity = getFacultyIdentity(faculty);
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
        <span>TRABAJO DE GRADO</span>
        <strong>TESIS</strong>
        {logo}
        <i />
        <small>{year}</small>
      </div>
    );
  return (
    <span className={styles.cover} style={theme} data-faculty={identity.id} aria-hidden="true">
      <span className={styles.coverSeal}>
        <span>TESIS</span>
        {logo}
      </span>
      <span className={styles.coverLines} />
      <span className={styles.coverYear}>{year}</span>
    </span>
  );
}

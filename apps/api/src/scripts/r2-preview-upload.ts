import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { r2Connection } from "../storage/r2.js";
import { thesisPreviewEnabled } from "@biblioteca-uam/contracts/thesis-preview";

const key = "theses/preview/lectura-muestra-v1.pdf";
let phase = "configuración";
try {
  if (!thesisPreviewEnabled()) throw new Error("La muestra local no está habilitada");
  const input = process.argv[2];
  if (!input) throw new Error("Indicar el PDF común de muestra");
  const data = await readFile(resolve(input));
  if (data.length > 1_000_000 || data.subarray(0, 5).toString() !== "%PDF-")
    throw new Error("Archivo de muestra inválido");
  const sha = createHash("sha256").update(data).digest("hex");
  const { client, bucket } = r2Connection();
  try {
    if (!bucket.endsWith("-pruebas")) throw new Error("Solo se admite un bucket de pruebas");
    let exists = false;
    phase = "comprobación del objeto";
    try {
      const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }), {
        abortSignal: AbortSignal.timeout(10_000)
      });
      if (head.Metadata?.sha256 !== sha)
        throw new Error("Existe otro archivo en el destino; no se reemplazará");
      exists = true;
    } catch (e) {
      if (!(
        e &&
        typeof e === "object" &&
        "$metadata" in e &&
        (e.$metadata as { httpStatusCode?: number })?.httpStatusCode === 404
      ))
        throw e;
    }
    phase = "carga del objeto";
    if (!exists)
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: data,
          ContentType: "application/pdf",
          CacheControl: "private, no-store",
          IfNoneMatch: "*",
          Metadata: { purpose: "development-preview", sha256: sha }
        }),
        { abortSignal: AbortSignal.timeout(15_000) }
      );
    console.log(
      exists
        ? "El PDF de muestra ya existe y coincide; no se modificó."
        : "Se cargó un único PDF de muestra en el bucket de pruebas. No se publicaron tesis."
    );
  } finally {
    client.destroy();
  }
} catch (error: unknown) {
  const status =
    error && typeof error === "object" && "$metadata" in error
      ? (error.$metadata as { httpStatusCode?: number }).httpStatusCode
      : undefined;
  console.error(
    "No se cargó la muestra: " +
      phase +
      (status ? " (HTTP " + status + ")" : "") +
      ". Verificá el PDF, el bucket de pruebas y el permiso Object Read & Write del token. No se sobrescribe ningún objeto."
  );
  process.exitCode = 1;
}

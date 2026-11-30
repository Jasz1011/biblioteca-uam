import { checkR2 } from "../storage/r2.js";

try {
  await checkR2();
  console.log("R2: conexión y lectura del índice autorizadas. No se subió ni descargó ningún PDF.");
  console.log("Esto no verifica que el bucket sea privado ni constituye un respaldo.");
} catch (error: unknown) {
  // Do not print SDK errors, signed URLs, request headers, object names or credentials.
  const configError =
    error instanceof Error &&
    /^(Faltan variables R2:|R2_ENDPOINT debe|R2_BUCKET no tiene)/.test(error.message);
  console.error(
    configError
      ? error.message
      : "R2: no se pudo comprobar la conexión. Revisá endpoint, token, bucket y red."
  );
  process.exitCode = 1;
}

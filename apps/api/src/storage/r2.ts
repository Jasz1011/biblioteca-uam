import {
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  S3Client
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export function r2Connection(env: NodeJS.ProcessEnv = process.env) {
  const required = [
    "R2_ENDPOINT",
    "R2_BUCKET",
    "R2_ACCESS_KEY_ID",
    "R2_SECRET_ACCESS_KEY"
  ] as const;
  const missing = required.filter((key) => !env[key]?.trim());
  if (missing.length) throw new Error(`Faltan variables R2: ${missing.join(", ")}`);
  const endpoint = new URL(env.R2_ENDPOINT!);
  if (
    endpoint.protocol !== "https:" ||
    !/^[a-f0-9]{32}(\.(eu|us|fedramp))?\.r2\.cloudflarestorage\.com$/.test(endpoint.hostname) ||
    endpoint.username ||
    endpoint.password ||
    endpoint.port ||
    endpoint.search ||
    endpoint.hash ||
    endpoint.pathname !== "/"
  ) {
    throw new Error("R2_ENDPOINT debe ser el endpoint HTTPS S3 oficial de Cloudflare");
  }
  const bucket = env.R2_BUCKET!.trim();
  if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)) {
    throw new Error("R2_BUCKET no tiene un nombre válido");
  }
  const client = new S3Client({
    endpoint: endpoint.origin,
    region: "auto",
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID!.trim(),
      secretAccessKey: env.R2_SECRET_ACCESS_KEY!.trim()
    },
    maxAttempts: 2
  });
  return { client, bucket };
}

/** Only called explicitly from the local CLI. Never reads document contents or logs object names. */
export async function checkR2() {
  const { client, bucket } = r2Connection();
  try {
    await client.send(new ListObjectsV2Command({ Bucket: bucket, MaxKeys: 1 }), {
      abortSignal: AbortSignal.timeout(10_000)
    });
  } finally {
    client.destroy();
  }
}

/** Server-only building block. The API caller must authorize the published thesis first.
 * The key must come from the database, never from a browser parameter.
 * A generated URL is shareable until it expires; it is not a single-use session.
 */
export async function thesisReadUrl(key: string, slug: string): Promise<string> {
  if (
    !/^theses\/[A-Za-z0-9/_-]+\.pdf$/.test(key) ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    key.length > 512 ||
    slug.length > 160
  ) {
    throw new Error("Referencia de documento inválida");
  }
  const { client, bucket } = r2Connection();
  try {
    const object = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }), {
      abortSignal: AbortSignal.timeout(6_000)
    });
    if (
      object.ContentType?.split(";")[0]?.trim().toLowerCase() !== "application/pdf" ||
      !object.ContentLength ||
      object.ContentLength < 1
    ) {
      throw new Error("El objeto no es un PDF disponible");
    }
    return await getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
        ResponseContentType: "application/pdf",
        ResponseContentDisposition: `attachment; filename="${slug}.pdf"`,
        ResponseCacheControl: "private, no-store"
      }),
      { expiresIn: 60 }
    );
  } finally {
    client.destroy();
  }
}

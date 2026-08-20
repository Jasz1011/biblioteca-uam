import { z } from "zod";

const provider = z.enum(["development", "http"]);

export const environmentSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    APP_ENV: z.enum(["development", "test", "staging", "production"]).default("development"),
    DATABASE_URL: z.string().min(1),
    REDIS_URL: z.string().url(),
    WEB_ORIGIN: z.string().url(),
    OIDC_ISSUER: z.string().url(),
    OIDC_INTERNAL_ISSUER: z.string().url().optional(),
    OIDC_API_AUDIENCE: z.string().min(1),
    CATALOG_PROVIDER: provider.default("development"),
    THESIS_PROVIDER: provider.default("development"),
    JOURNAL_PROVIDER: provider.default("development")
  })
  .superRefine((value, context) => {
    if (value.APP_ENV === "production") {
      for (const key of ["CATALOG_PROVIDER", "THESIS_PROVIDER", "JOURNAL_PROVIDER"] as const) {
        if (value[key] === "development") {
          context.addIssue({
            code: "custom",
            path: [key],
            message: "Un adaptador de desarrollo no puede activarse en producción"
          });
        }
      }
    }
  });

export type AppEnvironment = z.infer<typeof environmentSchema>;

export function parseEnvironment(input: NodeJS.ProcessEnv): AppEnvironment {
  return environmentSchema.parse(input);
}

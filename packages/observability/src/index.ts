import pino from "pino";

export function createLogger(name: string) {
  return pino({
    name,
    level: process.env.LOG_LEVEL ?? "info",
    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers.cookie",
        "token",
        "accessToken",
        "refreshToken",
        "cif",
        "email",
        "*.cif",
        "*.email"
      ],
      censor: "[REDACTED]"
    }
  });
}

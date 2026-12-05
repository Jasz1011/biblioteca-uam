export function inventoryEnabled(host: string, env: NodeJS.ProcessEnv = process.env) {
  try {
    return (
      ["localhost", "127.0.0.1", "[::1]"].includes(new URL("http://" + host).hostname) &&
      env.APP_ENV === "development" &&
      env.NODE_ENV !== "production" &&
      env.BACKOFFICE_PREVIEW_ENABLED === "true"
    );
  } catch {
    return false;
  }
}

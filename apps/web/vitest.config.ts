import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  oxc: {
    jsx: {
      runtime: "automatic"
    }
  },
  resolve: {
    alias: {
      "@": rootDir.replace(/[\\/]$/, "")
    }
  },
  test: {
    exclude: ["e2e/**", "**/node_modules/**", "**/.next/**"]
  }
});

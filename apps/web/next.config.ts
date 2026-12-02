import type { NextConfig } from "next";

const developmentScriptSource = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
const outputDirectory = process.env.NEXT_DIST_DIR;

const nextConfig: NextConfig = {
  ...(outputDirectory ? { distDir: outputDirectory } : {}),
  allowedDevOrigins: ["127.0.0.1", "localhost", "192.168.56.1"],
  output: "standalone",
  outputFileTracingIncludes: {
    "/modelo-y-reglamento/decoder/*": ["./node_modules/pdfjs-dist/wasm/*_nowasm_fallback.js"]
  },
  transpilePackages: ["@biblioteca-uam/ui", "@biblioteca-uam/contracts"],
  poweredByHeader: false,
  experimental: { optimizePackageImports: ["lucide-react"] },
  async redirects() {
    return [{ source: "/biblioteca/vista-previa", destination: "/biblioteca", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store, max-age=0" }]
      },
      {
        source: "/perfil",
        headers: [{ key: "Cache-Control", value: "private, no-store, max-age=0" }]
      },
      {
        source: "/gestion/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" }
        ]
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; script-src 'self' 'unsafe-inline'${developmentScriptSource}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' http://localhost:4000 http://localhost:8080; frame-ancestors 'none'; base-uri 'self'; form-action 'self' http://localhost:8080`
          }
        ]
      }
    ];
  }
};

export default nextConfig;

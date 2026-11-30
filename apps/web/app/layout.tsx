import type { Metadata, Viewport } from "next";
import { Montserrat, Source_Sans_3 } from "next/font/google";
import "@biblioteca-uam/ui/styles.css";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PortalOnly } from "@/components/portal-only";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const displayFont = Montserrat({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});
const bodyFont = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Biblioteca UAM", template: "%s · Biblioteca UAM" },
  description: "Portal digital de la Biblioteca Pablo Antonio Cuadra de la Universidad Americana.",
  applicationName: "Biblioteca UAM",
  openGraph: { type: "website", locale: "es_NI", siteName: "Biblioteca UAM" },
  robots: { index: true, follow: true }
};

export const viewport: Viewport = { themeColor: "#009ba8", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${displayFont.variable} ${bodyFont.variable}`}>
        <PortalOnly>
          <a className="skip-link" href="#contenido">
            Saltar al contenido principal
          </a>
        </PortalOnly>
        <PortalOnly>
          <SiteHeader />
        </PortalOnly>
        <main id="contenido">{children}</main>
        <PortalOnly>
          <SiteFooter />
        </PortalOnly>
      </body>
    </html>
  );
}

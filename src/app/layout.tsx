import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.scss";
import { getSiteConfig } from "@/lib/site-config";

function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace("#", "");
  return [
    Number.parseInt(cleaned.slice(0, 2), 16),
    Number.parseInt(cleaned.slice(2, 4), 16),
    Number.parseInt(cleaned.slice(4, 6), 16),
  ];
}

function toLinear(channel: number) {
  const normalized = channel / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function contrastRatio(a: [number, number, number], b: [number, number, number]) {
  const l1 = 0.2126 * toLinear(a[0]) + 0.7152 * toLinear(a[1]) + 0.0722 * toLinear(a[2]);
  const l2 = 0.2126 * toLinear(b[0]) + 0.7152 * toLinear(b[1]) + 0.0722 * toLinear(b[2]);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function buttonTextColor(backgroundHex: string) {
  const background = hexToRgb(backgroundHex);
  const dark: [number, number, number] = [8, 16, 20];
  const light: [number, number, number] = [245, 248, 252];
  return contrastRatio(background, dark) >= contrastRatio(background, light) ? "#081014" : "#f5f8fc";
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://auto-gdl.local"),
  title: {
    default: "Auto GDL | Automatizaciones para ventas y operaciones",
    template: "%s | Auto GDL",
  },
  description:
    "Landing moderna para ofrecer automatizaciones, integraciones y revenue ops con una experiencia rápida, accesible y lista para escalar.",
  keywords: [
    "automatizaciones",
    "salesforce",
    "apex",
    "integraciones",
    "revenue ops",
    "landing page",
  ],
  openGraph: {
    title: "Auto GDL | Automatizaciones para ventas y operaciones",
    description:
      "Automatizaciones sobrias, rápidas y medibles para equipos que quieren crecer con más control.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Auto GDL | Automatizaciones para ventas y operaciones",
    description:
      "Automatizaciones sobrias, rápidas y medibles para equipos que quieren crecer con más control.",
  },
};

export async function generateViewport(): Promise<Viewport> {
  const config = await getSiteConfig();
  const palette = config.themes[config.defaultMode];

  return {
    themeColor: palette.background,
    colorScheme: config.defaultMode,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config = await getSiteConfig();
  const backgroundOriginal = config.backgroundAsset ? `url("${config.backgroundAsset.originalUrl}")` : "none";
  const backgroundBlurred = config.backgroundAsset ? `url("${config.backgroundAsset.blurredUrl}")` : "none";
  const darkButtonText = buttonTextColor(config.themes.dark.secondary);
  const lightButtonText = buttonTextColor(config.themes.light.secondary);

  const rootStyle = {
    "--dark-primary": config.themes.dark.primary,
    "--dark-secondary": config.themes.dark.secondary,
    "--dark-accent": config.themes.dark.accent,
    "--dark-background": config.themes.dark.background,
    "--dark-surface": config.themes.dark.surface,
    "--dark-text": config.themes.dark.text,
    "--dark-muted": config.themes.dark.muted,
    "--dark-button-primary-text": darkButtonText,
    "--light-primary": config.themes.light.primary,
    "--light-secondary": config.themes.light.secondary,
    "--light-accent": config.themes.light.accent,
    "--light-background": config.themes.light.background,
    "--light-surface": config.themes.light.surface,
    "--light-text": config.themes.light.text,
    "--light-muted": config.themes.light.muted,
    "--light-button-primary-text": lightButtonText,
    "--site-background-image": backgroundOriginal,
    "--site-background-blur-image": backgroundBlurred,
  } as CSSProperties;

  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable}`}
      data-theme={config.defaultMode}
      style={rootStyle}
      suppressHydrationWarning
    >
      <body>
        <Script id="theme-init" strategy="beforeInteractive">
          {`try {
            const stored = window.localStorage.getItem("auto-gdl-theme");
            const nextTheme = stored === "light" || stored === "dark" ? stored : "${config.defaultMode}";
            document.documentElement.dataset.theme = nextTheme;
          } catch (_) {}
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}

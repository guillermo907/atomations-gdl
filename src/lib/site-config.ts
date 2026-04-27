import { blobStorageEnabled, readSiteConfigBlob, writeSiteConfigBlob } from "@/lib/blob-storage";
import { readJsonFile, writeJsonFile } from "@/lib/storage";
import type { SiteConfig, ThemePalette } from "@/types";

const SITE_CONFIG_FILE = "site-config.json";

export const defaultDarkPalette: ThemePalette = {
  primary: "#73f0ff",
  secondary: "#c4ff5f",
  accent: "#ff7e6b",
  background: "#071014",
  surface: "#0f1d23",
  text: "#eef8f7",
  muted: "#9db1b5",
};

export const defaultLightPalette: ThemePalette = {
  primary: "#0f766e",
  secondary: "#c7f36b",
  accent: "#ef6b57",
  background: "#f5f7fb",
  surface: "#ffffff",
  text: "#0f172a",
  muted: "#5f6b7a",
};

export const defaultSiteConfig: SiteConfig = {
  brandName: "Auto GDL",
  headline: "Automatizaciones elegantes para equipos que quieren crecer sin cargar más fricción.",
  subheadline:
    "Diseñamos sistemas de ventas y operaciones para que tu negocio responda más rápido, mida mejor y dependa menos del trabajo manual.",
  defaultMode: "dark",
  backgroundAsset: null,
  themes: {
    dark: defaultDarkPalette,
    light: defaultLightPalette,
  },
};

export async function getSiteConfig() {
  if (blobStorageEnabled()) {
    const fromBlob = await readSiteConfigBlob<SiteConfig>();
    if (fromBlob) {
      return fromBlob;
    }

    await writeSiteConfigBlob(defaultSiteConfig);
    return defaultSiteConfig;
  }

  return readJsonFile<SiteConfig>(SITE_CONFIG_FILE, defaultSiteConfig);
}

export async function saveSiteConfig(input: SiteConfig) {
  if (blobStorageEnabled()) {
    await writeSiteConfigBlob(input);
    return;
  }

  await writeJsonFile(SITE_CONFIG_FILE, input);
}

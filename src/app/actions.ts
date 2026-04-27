"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { processBackgroundUpload } from "@/lib/background-image";
import { requireAdminAuth } from "@/lib/auth-guard";
import { defaultSiteConfig, saveSiteConfig } from "@/lib/site-config";
import type { SiteConfig, ThemeMode, ThemePalette } from "@/types";

function value(formData: FormData, key: string, fallback = "") {
  return String(formData.get(key) ?? fallback).trim();
}

function readPalette(formData: FormData, mode: ThemeMode, fallback: ThemePalette): ThemePalette {
  return {
    primary: value(formData, `${mode}_primary`, fallback.primary),
    secondary: value(formData, `${mode}_secondary`, fallback.secondary),
    accent: value(formData, `${mode}_accent`, fallback.accent),
    background: value(formData, `${mode}_background`, fallback.background),
    surface: value(formData, `${mode}_surface`, fallback.surface),
    text: value(formData, `${mode}_text`, fallback.text),
    muted: value(formData, `${mode}_muted`, fallback.muted),
  };
}

function parseThemePayload(formData: FormData) {
  const raw = formData.get("themePayload");
  if (typeof raw !== "string" || raw.trim().length === 0) return null;

  try {
    const parsed = JSON.parse(raw) as SiteConfig["themes"];
    if (!parsed?.dark || !parsed?.light) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseBackgroundAssetPayload(formData: FormData) {
  const raw = formData.get("backgroundAssetPayload");
  if (typeof raw !== "string" || raw.trim().length === 0) return null;

  try {
    const parsed = JSON.parse(raw) as SiteConfig["backgroundAsset"];
    if (!parsed?.originalUrl || !parsed?.blurredUrl || !parsed?.updatedAt) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function saveBrandingAction(formData: FormData) {
  await requireAdminAuth();
  const themePayload = parseThemePayload(formData);
  const backgroundAssetPayload = parseBackgroundAssetPayload(formData);

  const nextConfig: SiteConfig = {
    brandName: value(formData, "brandName", defaultSiteConfig.brandName),
    headline: value(formData, "headline", defaultSiteConfig.headline),
    subheadline: value(formData, "subheadline", defaultSiteConfig.subheadline),
    defaultMode: (value(formData, "defaultMode", defaultSiteConfig.defaultMode) as ThemeMode) || "dark",
    backgroundAsset: backgroundAssetPayload ?? defaultSiteConfig.backgroundAsset,
    themes:
      themePayload ?? {
        dark: readPalette(formData, "dark", defaultSiteConfig.themes.dark),
        light: readPalette(formData, "light", defaultSiteConfig.themes.light),
      },
  };

  const existingBackgroundOriginal = value(formData, "backgroundOriginalUrl");
  const existingBackgroundBlurred = value(formData, "backgroundBlurredUrl");

  if (!backgroundAssetPayload && existingBackgroundOriginal && existingBackgroundBlurred) {
    nextConfig.backgroundAsset = {
      originalUrl: existingBackgroundOriginal,
      blurredUrl: existingBackgroundBlurred,
      updatedAt: value(formData, "backgroundUpdatedAt", new Date().toISOString()),
    };
  }

  const upload = formData.get("backgroundImage");
  if (upload instanceof File && upload.size > 0) {
    const processed = await processBackgroundUpload(upload);
    nextConfig.backgroundAsset = processed.asset;
    nextConfig.themes = processed.themes;
  }

  await saveSiteConfig(nextConfig);
  revalidatePath("/", "layout");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function resetBrandingAction() {
  await requireAdminAuth();

  await saveSiteConfig(defaultSiteConfig);
  revalidatePath("/", "layout");
  revalidatePath("/admin");
  redirect("/admin");
}

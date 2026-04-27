import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { blobStorageEnabled, putPublicBlob } from "@/lib/blob-storage";
import type { BackgroundAsset, ThemePalette } from "@/types";

const MAX_UPLOAD_BYTES = 16 * 1024 * 1024;
const NORMALIZED_WIDTH = 2200;
const NORMALIZED_HEIGHT = 1600;
const BLUR_WIDTH = 1600;
const BLUR_HEIGHT = 1200;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function componentToHex(value: number) {
  return Math.round(clamp(value, 0, 255)).toString(16).padStart(2, "0");
}

function rgbToHex(rgb: [number, number, number]) {
  return `#${componentToHex(rgb[0])}${componentToHex(rgb[1])}${componentToHex(rgb[2])}`;
}

function mix(a: [number, number, number], b: [number, number, number], weight: number): [number, number, number] {
  return [
    a[0] * (1 - weight) + b[0] * weight,
    a[1] * (1 - weight) + b[1] * weight,
    a[2] * (1 - weight) + b[2] * weight,
  ];
}

function toLinear(channel: number) {
  const normalized = channel / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance([r, g, b]: [number, number, number]) {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function luminance(rgb: [number, number, number]) {
  return relativeLuminance(rgb);
}

function saturation([r, g, b]: [number, number, number]) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === 0) return 0;
  return (max - min) / max;
}

function ensureContrast(base: [number, number, number], targetLight: boolean) {
  const limit = targetLight ? 0.78 : 0.22;
  let next = [...base] as [number, number, number];
  let guard = 0;

  while (guard < 16) {
    const value = luminance(next);
    if ((targetLight && value >= limit) || (!targetLight && value <= limit)) {
      return next;
    }

    next = targetLight ? mix(next, [255, 255, 255], 0.18) : mix(next, [0, 0, 0], 0.18);
    guard += 1;
  }

  return next;
}

function contrastRatio(a: [number, number, number], b: [number, number, number]) {
  const lighter = Math.max(relativeLuminance(a), relativeLuminance(b));
  const darker = Math.min(relativeLuminance(a), relativeLuminance(b));
  return (lighter + 0.05) / (darker + 0.05);
}

function readableButtonText(background: [number, number, number]) {
  const darkText: [number, number, number] = [8, 16, 20];
  const lightText: [number, number, number] = [245, 248, 252];

  return contrastRatio(background, darkText) >= contrastRatio(background, lightText) ? darkText : lightText;
}

function ensureContrastAgainst(
  base: [number, number, number],
  against: [number, number, number],
  minimumRatio: number,
  preferLightening: boolean,
) {
  let next = [...base] as [number, number, number];
  let guard = 0;

  while (guard < 20 && contrastRatio(next, against) < minimumRatio) {
    next = preferLightening ? mix(next, [255, 255, 255], 0.12) : mix(next, [0, 0, 0], 0.12);
    guard += 1;
  }

  return next;
}

function normalizeInteractiveColor(
  base: [number, number, number],
  background: [number, number, number],
  preferDarkText: boolean,
) {
  const adjusted = preferDarkText
    ? ensureContrastAgainst(base, background, 2.8, true)
    : ensureContrastAgainst(base, background, 2.8, false);

  const text = readableButtonText(adjusted);
  const textIsDark = text[0] < 100;

  if (contrastRatio(adjusted, text) >= 4.5) {
    return adjusted;
  }

  return textIsDark
    ? ensureContrastAgainst(adjusted, text, 4.5, true)
    : ensureContrastAgainst(adjusted, text, 4.5, false);
}

function extractPaletteCandidates(pixels: Uint8Array) {
  const entries: Array<{ rgb: [number, number, number]; lum: number; sat: number; score: number }> = [];

  for (let index = 0; index < pixels.length; index += 4) {
    const alpha = pixels[index + 3] / 255;
    if (alpha < 0.5) continue;

    const rgb: [number, number, number] = [pixels[index], pixels[index + 1], pixels[index + 2]];
    const lum = luminance(rgb);
    const sat = saturation(rgb);
    const score = sat * 1.2 + (1 - Math.abs(lum - 0.55));
    entries.push({ rgb, lum, sat, score });
  }

  const sortedByScore = [...entries].sort((a, b) => b.score - a.score);
  const sortedByLight = [...entries].sort((a, b) => b.lum - a.lum);
  const sortedByDark = [...entries].sort((a, b) => a.lum - b.lum);

  const average = entries.reduce<[number, number, number]>(
    (acc, item) => [acc[0] + item.rgb[0], acc[1] + item.rgb[1], acc[2] + item.rgb[2]],
    [0, 0, 0],
  );

  const divisor = Math.max(entries.length, 1);

  return {
    average: [average[0] / divisor, average[1] / divisor, average[2] / divisor] as [number, number, number],
    vibrant: sortedByScore[0]?.rgb ?? [115, 240, 255],
    accent: sortedByScore[12]?.rgb ?? sortedByScore[1]?.rgb ?? [255, 126, 107],
    light: sortedByLight[Math.floor(sortedByLight.length * 0.08)]?.rgb ?? [244, 251, 251],
    dark: sortedByDark[Math.floor(sortedByDark.length * 0.08)]?.rgb ?? [7, 16, 20],
  };
}

export async function processBackgroundUpload(file: File): Promise<{
  asset: BackgroundAsset;
  themes: { dark: ThemePalette; light: ThemePalette };
}> {
  if (!file.type.startsWith("image/")) {
    throw new Error("The uploaded file is not an image.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("The uploaded image is too large. Please use an image smaller than 16MB.");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const useBlob = blobStorageEnabled();

  if (!useBlob) {
    await mkdir(uploadsDir, { recursive: true });
  }

  const stamp = Date.now();
  const originalFileName = `hero-${stamp}.webp`;
  const blurFileName = `hero-${stamp}-blur.webp`;
  const originalPathname = `uploads/${originalFileName}`;
  const blurPathname = `uploads/${blurFileName}`;
  const originalPath = path.join(uploadsDir, originalFileName);
  const blurPath = path.join(uploadsDir, blurFileName);

  let normalized: Buffer;

  try {
    normalized = await sharp(bytes, { limitInputPixels: 64_000_000 })
      .rotate()
      .trim({ threshold: 10 })
      .resize({
        width: NORMALIZED_WIDTH,
        height: NORMALIZED_HEIGHT,
        fit: "inside",
        withoutEnlargement: true,
      })
      .flatten({ background: "#071014" })
      .webp({ quality: 84, effort: 5 })
      .toBuffer();
  } catch {
    throw new Error("The image could not be processed. Try a JPG, PNG, or WebP with simpler dimensions.");
  }

  let originalUrl: string;
  let blurredUrl: string;

  if (useBlob) {
    originalUrl = await putPublicBlob(originalPathname, normalized, "image/webp");
  } else {
    await writeFile(originalPath, normalized);
    originalUrl = `/${originalPathname}`;
  }

  const blurred = await sharp(normalized)
    .resize({
      width: BLUR_WIDTH,
      height: BLUR_HEIGHT,
      fit: "cover",
      position: "attention",
      withoutEnlargement: true,
    })
    .blur(24)
    .modulate({ saturation: 1.06, brightness: 0.9 })
    .webp({ quality: 72, effort: 4 })
    .toBuffer();
  if (useBlob) {
    blurredUrl = await putPublicBlob(blurPathname, blurred, "image/webp");
  } else {
    await writeFile(blurPath, blurred);
    blurredUrl = `/${blurPathname}`;
  }

  const { data, info } = await sharp(normalized)
    .resize(64, 64, { fit: "cover" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const candidates = extractPaletteCandidates(new Uint8Array(data.buffer, data.byteOffset, info.width * info.height * 4));
  const darkBackground = ensureContrast(mix(candidates.dark, [4, 8, 12], 0.48), false);
  const darkSurface = ensureContrast(mix(candidates.dark, candidates.average, 0.16), false);
  const darkText = ensureContrast(mix(candidates.light, [255, 255, 255], 0.2), true);
  const darkMuted = mix(darkText, darkBackground, 0.42);

  const lightBackground = ensureContrast(mix(candidates.light, [255, 255, 255], 0.74), true);
  const lightSurface = ensureContrast(mix(candidates.light, [255, 255, 255], 0.52), true);
  const lightText = ensureContrast(mix(candidates.dark, [0, 0, 0], 0.26), false);
  const lightMuted = mix(lightText, lightBackground, 0.48);

  const primary = normalizeInteractiveColor(candidates.vibrant, darkBackground, false);
  const secondary = normalizeInteractiveColor(mix(candidates.average, [220, 255, 110], 0.28), darkBackground, true);
  const accent = normalizeInteractiveColor(candidates.accent, darkBackground, false);

  const lightPrimary = normalizeInteractiveColor(mix(primary, [0, 0, 0], 0.28), lightBackground, false);
  const lightSecondary = normalizeInteractiveColor(mix(secondary, [20, 20, 20], 0.18), lightBackground, true);
  const lightAccent = normalizeInteractiveColor(mix(accent, [0, 0, 0], 0.18), lightBackground, false);

  return {
    asset: {
      originalUrl,
      blurredUrl,
      updatedAt: new Date().toISOString(),
    },
    themes: {
      dark: {
        primary: rgbToHex(primary),
        secondary: rgbToHex(secondary),
        accent: rgbToHex(accent),
        background: rgbToHex(darkBackground),
        surface: rgbToHex(darkSurface),
        text: rgbToHex(darkText),
        muted: rgbToHex(darkMuted),
      },
      light: {
        primary: rgbToHex(lightPrimary),
        secondary: rgbToHex(lightSecondary),
        accent: rgbToHex(lightAccent),
        background: rgbToHex(lightBackground),
        surface: rgbToHex(lightSurface),
        text: rgbToHex(lightText),
        muted: rgbToHex(lightMuted),
      },
    },
  };
}

"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./live-theme-preview.module.scss";
import type { SiteConfig, ThemeMode } from "@/types";

type Props = {
  initialConfig: SiteConfig;
};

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

export function LiveThemePreview({ initialConfig }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<ThemeMode>(initialConfig.defaultMode);
  const [config, setConfig] = useState(initialConfig);
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null);
  const [pendingImageName, setPendingImageName] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "ready" | "error">("idle");
  const [uploadError, setUploadError] = useState<string | null>(null);

  const palette = config.themes[mode];
  const localButtonText = buttonTextColor(palette.secondary);
  const previewBackgroundUrl = pendingImageUrl ?? config.backgroundAsset?.blurredUrl ?? null;
  const previewOriginalImageUrl = pendingImageUrl ?? config.backgroundAsset?.originalUrl ?? null;

  const previewStyle = useMemo(
    () =>
      ({
        "--color-primary": palette.primary,
        "--color-secondary": palette.secondary,
        "--color-accent": palette.accent,
        "--color-background": palette.background,
        "--color-surface": palette.surface,
        "--color-text": palette.text,
        "--color-muted": palette.muted,
        "--button-primary-text": localButtonText,
        "--preview-blur": previewBackgroundUrl ? `url("${previewBackgroundUrl}")` : "none",
      }) as CSSProperties,
    [localButtonText, palette, previewBackgroundUrl],
  );

  useEffect(() => {
    return () => {
      if (pendingImageUrl) {
        URL.revokeObjectURL(pendingImageUrl);
      }
    };
  }, [pendingImageUrl]);

  async function handleImageSelection(file: File | null) {
    if (!file) {
      if (pendingImageUrl) {
        URL.revokeObjectURL(pendingImageUrl);
      }
      setPendingImageUrl(null);
      setPendingImageName(null);
      setUploadProgress(0);
      setUploadState("idle");
      setUploadError(null);
      return;
    }

    setPendingImageName(file.name);
    setUploadProgress(0);
    setUploadState("uploading");
    setUploadError(null);

    const nextUrl = URL.createObjectURL(file);
    setPendingImageUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }
      return nextUrl;
    });

    const formData = new FormData();
    formData.set("backgroundImage", file);

    const response = await new Promise<Response>((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open("POST", "/api/admin/background-upload");
      request.responseType = "text";

      request.upload.onprogress = (event) => {
        if (!event.lengthComputable) return;
        setUploadProgress(Math.max(8, Math.round((event.loaded / event.total) * 88)));
      };

      request.onload = () => {
        resolve(
          new Response(request.responseText, {
            status: request.status,
            statusText: request.statusText,
            headers: { "Content-Type": request.getResponseHeader("Content-Type") ?? "application/json" },
          }),
        );
      };

      request.onerror = () => {
        reject(new Error("No se pudo subir la imagen."));
      };

      request.send(formData);
    });

    const payload = (await response.json()) as
      | { asset: SiteConfig["backgroundAsset"]; themes: SiteConfig["themes"] }
      | { error?: string };

    if (!response.ok || !("asset" in payload) || !payload.asset) {
      setUploadState("error");
      setUploadProgress(0);
      setUploadError("error" in payload && payload.error ? payload.error : "No se pudo procesar la imagen.");
      return;
    }

    setConfig((current) => ({
      ...current,
      backgroundAsset: payload.asset,
      themes: payload.themes,
    }));
    setPendingImageUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }
      return null;
    });
    setUploadProgress(100);
    setUploadState("ready");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  const currentImageDate = config.backgroundAsset
    ? new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" }).format(
        new Date(config.backgroundAsset.updatedAt),
      )
    : null;

  return (
    <div className={styles.wrapper}>
      <div className={styles.controls}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="brandName">
            Marca
          </label>
          <input
            className={styles.input}
            id="brandName"
            name="brandName"
            onChange={(event) => {
              const nextValue = event.target.value;
              setConfig((current) => ({
                ...current,
                brandName: nextValue,
              }));
            }}
            value={config.brandName}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="headline">
            Headline
          </label>
          <textarea
            className={styles.textarea}
            id="headline"
            name="headline"
            onChange={(event) => {
              const nextValue = event.target.value;
              setConfig((current) => ({
                ...current,
                headline: nextValue,
              }));
            }}
            value={config.headline}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="subheadline">
            Subheadline
          </label>
          <textarea
            id="subheadline"
            name="subheadline"
            className={styles.textarea}
            onChange={(event) => {
              const nextValue = event.target.value;
              setConfig((current) => ({
                ...current,
                subheadline: nextValue,
              }));
            }}
            value={config.subheadline}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="defaultMode">
            Tema predeterminado
          </label>
          <select
            className={styles.select}
            id="defaultMode"
            name="defaultMode"
            onChange={(event) => {
              const nextValue = event.target.value as ThemeMode;
              setConfig((current) => ({
                ...current,
                defaultMode: nextValue,
              }));
              setMode(nextValue);
            }}
            value={config.defaultMode}
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="backgroundImage">
            Imagen de fondo
          </label>
          <input
            accept="image/*"
            className={styles.input}
            id="backgroundImage"
            name="backgroundImage"
            ref={inputRef}
            onChange={async (event) => {
              try {
                await handleImageSelection(event.target.files?.[0] ?? null);
              } catch {
                setUploadState("error");
                setUploadProgress(0);
                setUploadError("No se pudo completar la carga de la imagen.");
              }
            }}
            type="file"
          />
          <p className={styles.uploadHint}>
            Al guardar, se genera el blur automáticamente y se sugieren colores para light y dark basados en la imagen.
          </p>
        </div>

        {uploadState !== "idle" ? (
          <div className={styles.pendingUpload}>
            <div className={styles.pendingUploadHeader}>
              <strong>
                {uploadState === "ready"
                  ? "Wallpaper aplicado al preview"
                  : uploadState === "error"
                    ? "Error al cargar"
                    : "Subiendo y generando paleta"}
              </strong>
              <span>{uploadProgress}%</span>
            </div>
            <div
              aria-hidden="true"
              className={styles.pendingUploadBar}
              style={{ "--upload-progress": `${uploadProgress}%` } as CSSProperties}
            />
            <p className={styles.pendingUploadMeta}>
              {uploadError
                ? uploadError
                : uploadState === "ready"
                  ? "El wallpaper y los colores ya se aplicaron al preview. Solo falta guardar cambios del sitio."
                  : pendingImageName
                    ? `${pendingImageName} se esta procesando para actualizar fondo y paleta.`
                    : "Procesando imagen seleccionada."}
            </p>
          </div>
        ) : null}

        {previewOriginalImageUrl ? (
          <div className={styles.currentImage}>
            <div
              className={styles.currentImagePreview}
              style={{ backgroundImage: `url("${previewOriginalImageUrl}")` }}
            />
            <div className={styles.currentImageMeta}>
              {pendingImageUrl
                ? "Vista previa pendiente. Se aplicara al guardar."
                : `Imagen activa actualizada: ${currentImageDate}`}
            </div>
          </div>
        ) : null}

        <input name="backgroundOriginalUrl" type="hidden" value={config.backgroundAsset?.originalUrl ?? ""} />
        <input name="backgroundBlurredUrl" type="hidden" value={config.backgroundAsset?.blurredUrl ?? ""} />
        <input name="backgroundUpdatedAt" type="hidden" value={config.backgroundAsset?.updatedAt ?? ""} />

        <div className={styles.modeTabs}>
          {(["dark", "light"] as ThemeMode[]).map((item) => (
            <button
              key={item}
              className={item === mode ? `${styles.modeButton} ${styles.modeButtonActive}` : styles.modeButton}
              onClick={() => setMode(item)}
              type="button"
            >
              {item === "dark" ? "Dark palette" : "Light palette"}
            </button>
          ))}
        </div>

        <div className={styles.paletteGrid}>
          {[
            ["primary", "Primary"],
            ["secondary", "Secondary"],
            ["accent", "Accent"],
            ["background", "Background"],
            ["surface", "Surface"],
            ["text", "Text"],
            ["muted", "Muted"],
          ].map(([name, label]) => (
            <label key={name} className={styles.paletteField}>
              <span className={styles.label}>{label}</span>
              <div className={styles.swatchControl}>
                <input
                  aria-label={`${mode} ${label}`}
                  className={styles.swatch}
                  value={palette[name as keyof typeof palette] as string}
                  name={`${mode}_${name}`}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setConfig((current) => {
                      const paletteByMode = current.themes[mode];

                      return {
                        ...current,
                        themes: {
                          ...current.themes,
                          [mode]: {
                            ...paletteByMode,
                            [name]: nextValue,
                          },
                        },
                      };
                    });
                  }}
                  type="color"
                />
                <span className={styles.swatchValue}>{palette[name as keyof typeof palette] as string}</span>
              </div>
            </label>
          ))}
        </div>

        {(["dark", "light"] as ThemeMode[]).flatMap((hiddenMode) =>
          (["primary", "secondary", "accent", "background", "surface", "text", "muted"] as const).map((key) => (
            <input
              key={`${hiddenMode}_${key}_hidden`}
              name={`${hiddenMode}_${key}`}
              type="hidden"
              value={config.themes[hiddenMode][key]}
            />
          )),
        )}
        <input name="themePayload" type="hidden" value={JSON.stringify(config.themes)} />
        <input name="backgroundAssetPayload" type="hidden" value={JSON.stringify(config.backgroundAsset)} />
      </div>

      <section className={styles.preview} style={previewStyle}>
        <div className={styles.previewSurface}>
          <div className={styles.previewBanner}>
            <div className={styles.previewNav}>
              <div className={styles.previewBrand}>
                <span className={styles.previewBrandDot} />
                <span>{config.brandName}</span>
              </div>
              <div className={styles.previewNavLinks}>
                <span>Servicios</span>
                <span>Proceso</span>
                <span>Contacto</span>
              </div>
            </div>

            <div className={styles.previewHeroGrid}>
              <div className={styles.previewHeroCopy}>
                <p className={styles.previewEyebrow}>{mode === "dark" ? "Dark mode" : "Light mode"}</p>
                <h4 className={styles.previewHeadline}>{config.headline}</h4>
                <p className={styles.previewCopy}>{config.subheadline}</p>
                <div className={styles.previewActions}>
                  <span className={styles.previewPrimary}>Diagnóstico</span>
                  <span className={styles.previewSecondary}>Casos de uso</span>
                </div>
              </div>

              <div className={styles.previewAside}>
                <article className={styles.previewMiniCard}>
                  <div className={styles.previewMiniLine} />
                  <strong>Implementación rápida</strong>
                  <p>Auditoría, propuesta y primer build con una señal visual fiel al landing.</p>
                </article>
              </div>
            </div>

            <div className={styles.previewMetrics}>
              <div>
                <strong>48h</strong>
                <span>mapa del proceso</span>
              </div>
              <div>
                <strong>3x</strong>
                <span>mejor seguimiento</span>
              </div>
              <div>
                <strong>0</strong>
                <span>ruido innecesario</span>
              </div>
            </div>

            <div className={styles.previewDots}>
              <span className={styles.dot} style={{ background: palette.primary }} />
              <span className={styles.dot} style={{ background: palette.secondary }} />
              <span className={styles.dot} style={{ background: palette.accent }} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

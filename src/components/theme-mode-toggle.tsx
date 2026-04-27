"use client";

import { useEffect, useState } from "react";
import styles from "./theme-mode-toggle.module.scss";
import type { ThemeMode } from "@/types";

type Props = {
  defaultMode: ThemeMode;
};

export function ThemeModeToggle({ defaultMode }: Props) {
  const [mode, setMode] = useState<ThemeMode>(defaultMode);

  useEffect(() => {
    const stored = window.localStorage.getItem("auto-gdl-theme");
    const nextMode = stored === "light" || stored === "dark" ? stored : defaultMode;
    document.documentElement.dataset.theme = nextMode;
    setMode(nextMode);
  }, [defaultMode]);

  function applyMode(nextMode: ThemeMode) {
    setMode(nextMode);
    document.documentElement.dataset.theme = nextMode;
    window.localStorage.setItem("auto-gdl-theme", nextMode);
  }

  return (
    <div className={styles.toggle} role="group" aria-label="Theme mode">
      <button
        className={mode === "dark" ? styles.active : undefined}
        onClick={() => applyMode("dark")}
        type="button"
      >
        Dark
      </button>
      <button
        className={mode === "light" ? styles.active : undefined}
        onClick={() => applyMode("light")}
        type="button"
      >
        Light
      </button>
    </div>
  );
}

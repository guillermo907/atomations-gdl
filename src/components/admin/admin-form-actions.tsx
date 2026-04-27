"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import styles from "@/app/admin/admin.module.scss";

type Props = {
  resetAction: (formData: FormData) => void | Promise<void>;
};

function inferStatusMessage(formData: FormData | null) {
  if (!formData) {
    return "Guardando configuracion del sitio.";
  }

  const upload = formData.get("backgroundImage");
  const hasBackgroundUpload = upload instanceof File && upload.size > 0;

  if (hasBackgroundUpload) {
    return "Subiendo imagen, calculando blur y aplicando paleta.";
  }

  return "Aplicando tema y actualizando preview del sitio.";
}

export function AdminFormActions({ resetAction }: Props) {
  const { pending, data } = useFormStatus();
  const [progress, setProgress] = useState(0);

  const targetMessage = useMemo(() => inferStatusMessage(data), [data]);

  useEffect(() => {
    if (!pending) {
      const resetTimer = window.setTimeout(() => {
        setProgress(0);
      }, 0);

      return () => window.clearTimeout(resetTimer);
    }

    const startTimer = window.setTimeout(() => {
      setProgress(12);
    }, 0);

    const steps = [28, 46, 64, 78, 88, 94];
    let index = 0;

    const timer = window.setInterval(() => {
      setProgress((current) => {
        if (index >= steps.length) return current;
        const next = Math.max(current, steps[index]);
        index += 1;
        return next;
      });
    }, 380);

    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(timer);
    };
  }, [pending]);

  const statusMessage = pending ? targetMessage : "";

  return (
    <>
      {pending ? (
        <div className={styles.submitStatus} aria-live="polite" aria-atomic="true">
          <div className={styles.submitStatusHeader}>
            <strong>Aplicando cambios</strong>
            <span>{progress}%</span>
          </div>
          <div
            aria-hidden="true"
            className={styles.submitStatusBar}
            style={{ "--submit-progress": `${progress}%` } as CSSProperties}
          />
          <p>{statusMessage}</p>
        </div>
      ) : null}

      <div className={styles.saveRow}>
        <button className={styles.resetButton} disabled={pending} formAction={resetAction} type="submit">
          Volver al tema predeterminado
        </button>
        <button className={styles.saveButton} disabled={pending} type="submit">
          {pending ? "Aplicando..." : "Guardar cambios del sitio"}
        </button>
      </div>
    </>
  );
}

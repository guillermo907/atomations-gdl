"use client";

import { useEffect, useRef } from "react";
import styles from "./water-showcase.module.scss";

type Droplet = {
  x: number;
  y: number;
  radius: number;
  strength: number;
};

type WaterPalette = {
  backgroundStart: string;
  backgroundMid: string;
  backgroundEnd: string;
  waveColors: string[];
  ringPrimaryBase: [number, number, number];
  ringSecondaryBase: [number, number, number];
  ringTertiaryBase: [number, number, number];
};

function hexToRgb(color: string): [number, number, number] | null {
  const cleaned = color.trim().replace("#", "");
  if (cleaned.length !== 6) return null;
  const r = Number.parseInt(cleaned.slice(0, 2), 16);
  const g = Number.parseInt(cleaned.slice(2, 4), 16);
  const b = Number.parseInt(cleaned.slice(4, 6), 16);
  if ([r, g, b].some((value) => Number.isNaN(value))) return null;
  return [r, g, b];
}

function rgbBase(color: string, fallback: [number, number, number]): [number, number, number] {
  return hexToRgb(color) ?? fallback;
}

function rgbaFromBase(base: [number, number, number], alpha: number) {
  const [r, g, b] = base;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixRgb(
  left: [number, number, number],
  right: [number, number, number],
  ratio: number,
): [number, number, number] {
  const t = Math.min(1, Math.max(0, ratio));
  return [
    Math.round(left[0] * (1 - t) + right[0] * t),
    Math.round(left[1] * (1 - t) + right[1] * t),
    Math.round(left[2] * (1 - t) + right[2] * t),
  ];
}

function readPalette(): WaterPalette {
  const styles = window.getComputedStyle(document.documentElement);
  const primary = styles.getPropertyValue("--color-primary").trim() || "#73f0ff";
  const secondary = styles.getPropertyValue("--color-secondary").trim() || "#c4ff5f";
  const accent = styles.getPropertyValue("--color-accent").trim() || "#ff7e6b";
  const background = styles.getPropertyValue("--color-background").trim() || "#071014";
  const primaryBase = rgbBase(primary, [115, 240, 255]);
  const secondaryBase = rgbBase(secondary, [196, 255, 95]);
  const accentBase = rgbBase(accent, [255, 126, 107]);
  const backgroundBase = rgbBase(background, [7, 16, 20]);
  const aquaBase = mixRgb(primaryBase, secondaryBase, 0.52);
  const sunsetBase = mixRgb(primaryBase, accentBase, 0.48);
  const limeCoralBase = mixRgb(secondaryBase, accentBase, 0.42);
  const deepStart = mixRgb(backgroundBase, primaryBase, 0.14);
  const deepEnd = mixRgb(backgroundBase, accentBase, 0.1);

  return {
    backgroundStart: rgbaFromBase(deepStart, 0.96),
    backgroundMid: rgbaFromBase(aquaBase, 0.28),
    backgroundEnd: rgbaFromBase(deepEnd, 0.98),
    waveColors: [
      rgbaFromBase(primaryBase, 0.28),
      rgbaFromBase(secondaryBase, 0.16),
      rgbaFromBase(accentBase, 0.13),
      rgbaFromBase(aquaBase, 0.22),
      rgbaFromBase(sunsetBase, 0.17),
      rgbaFromBase(limeCoralBase, 0.14),
    ],
    ringPrimaryBase: primaryBase,
    ringSecondaryBase: secondaryBase,
    ringTertiaryBase: accentBase,
  };
}

export function WaterShowcase() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const element = canvas;

    const context = element.getContext("2d");
    if (!context) return;
    const ctx = context;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const droplets: Droplet[] = [];
    const pointer = { x: 0, y: 0, active: false };
    let palette = readPalette();
    let width = 0;
    let height = 0;
    let rafId = 0;
    const observer = new MutationObserver(() => {
      palette = readPalette();
    });

    function resize() {
      const rect = element.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      element.width = Math.floor(width * dpr);
      element.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function addDroplet(x: number, y: number, strength = 1) {
      droplets.push({
        x,
        y,
        radius: 18,
        strength,
      });
    }

    function drawBackground(time: number) {
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, palette.backgroundStart);
      gradient.addColorStop(0.55, palette.backgroundMid);
      gradient.addColorStop(1, palette.backgroundEnd);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      ctx.globalAlpha = 0.28;
      for (let line = 0; line < 20; line += 1) {
        const baseY = (height / 18) * line;
        ctx.beginPath();
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= width; x += 16) {
          const wave = Math.sin(x * 0.012 + time * 0.0018 + line * 0.6) * 10;
          ctx.lineTo(x, baseY + wave);
        }
        ctx.strokeStyle = palette.waveColors[line % palette.waveColors.length];
        ctx.lineWidth = line % 3 === 0 ? 1.2 : 0.9;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function drawDroplets() {
      for (let index = droplets.length - 1; index >= 0; index -= 1) {
        const droplet = droplets[index];
        droplet.radius += 1.6 * droplet.strength;
        droplet.strength *= 0.986;

        if (droplet.radius > 220 || droplet.strength < 0.08) {
          droplets.splice(index, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(droplet.x, droplet.y, droplet.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rgbaFromBase(palette.ringPrimaryBase, 0.19 * droplet.strength);
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(droplet.x, droplet.y, droplet.radius * 0.62, 0, Math.PI * 2);
        ctx.strokeStyle = rgbaFromBase(palette.ringSecondaryBase, 0.16 * droplet.strength);
        ctx.lineWidth = 1.15;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(droplet.x, droplet.y, droplet.radius * 0.42, 0, Math.PI * 2);
        ctx.strokeStyle = rgbaFromBase(palette.ringTertiaryBase, 0.13 * droplet.strength);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    function animate(time: number) {
      drawBackground(time);
      drawDroplets();

      if (pointer.active && !prefersReducedMotion && Math.random() > 0.72) {
        addDroplet(pointer.x, pointer.y, 0.8);
      }

      rafId = window.requestAnimationFrame(animate);
    }

    function handlePointerMove(event: PointerEvent) {
      const rect = element.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      addDroplet(pointer.x, pointer.y, 1.05);
    }

    function handlePointerLeave() {
      pointer.active = false;
    }

    resize();
    addDroplet(width * 0.3, height * 0.45, 1.1);
    addDroplet(width * 0.68, height * 0.35, 0.85);

    element.addEventListener("pointermove", handlePointerMove);
    element.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("resize", resize);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      element.removeEventListener("pointermove", handlePointerMove);
      element.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section className={styles.section} aria-labelledby="water-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Experiencia</p>
          <h2 id="water-title">Una señal visual más viva para hablar de sistemas fluidos.</h2>
          <p>
            Esta sección convierte la metáfora en interfaz: automatización como algo que absorbe fricción,
            se adapta al movimiento y mantiene la operación en flujo. Mueve el cursor para interactuar.
          </p>
        </div>

        <div className={styles.canvasFrame}>
          <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          <div className={styles.overlayCard}>
            <span>Live motion surface</span>
            <strong>Responsive water field</strong>
            <p>Visual premium de alto impacto sin sacrificar rendimiento.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

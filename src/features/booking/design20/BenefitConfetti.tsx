"use client";

import { useEffect, useRef } from "react";
import styles from "./BenefitApplied.module.css";

export const celebrationMs = 3200;
const palette = ["--red-600", "--confetti-plum", "--amber-500", "--confetti-mint", "--white"];
const random = (min: number, max: number) => min + Math.random() * (max - min);

function makePieces(count: number, colors: string[]) {
  return Array.from({ length: count }, (_, i) => {
    const ribbon = i % 4 === 0;
    return {
      // Spread a circular burst evenly around the centre.
      angle: ((i + random(-0.35, 0.35)) / count) * Math.PI * 2,
      start: random(0, 0.15),
      travel: random(2.1, 2.85),
      reach: random(0.85, 1.15),
      phase: random(0, Math.PI * 2),
      spin: random(-4.5, 4.5),
      size: ribbon ? random(22, 34) : random(9, 20),
      ribbon,
      shape: i % 3,
      color: colors[ribbon ? (i / 4) % 2 : i % colors.length],
    };
  });
}

export default function BenefitConfetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!canvas || reducedMotion.matches || window.matchMedia("(forced-colors: active)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const colors = getComputedStyle(canvas);
    const compact = canvas.clientWidth < 640;
    const pieces = makePieces(compact ? 40 : 64, palette.map(token => colors.getPropertyValue(token).trim()));
    const streamers = [
      new Path2D("M-.5 -2 C1 -1.7 -1.2 -.8 .1 -.35 C1.5 .1 -1.1 .8 .4 2"),
      new Path2D("M.8 -2 C1.2 -.4 .9 .4 -.1 .2 C-1.8 -.1 -.5 -1.7 .6 -.9 C1.8 .1 .3 1.6 -1 1.8"),
      new Path2D("M-1 -1.7 C.5 -1.1 .7 -.2 .1 .2 C-.7 .8 -1.1 -.4 -.3 -.5 C1 -.7 1.2 1.3 .4 2"),
    ];
    let width = 0;
    let height = 0;
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const resolution = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * resolution);
      canvas.height = Math.round(height * resolution);
      ctx.setTransform(resolution, 0, 0, resolution, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let frame = 0;
    const started = performance.now();
    const draw = (now: number) => {
      const elapsedMs = now - started;
      ctx.clearRect(0, 0, width, height);
      if (elapsedMs >= celebrationMs || reducedMotion.matches) return;
      for (const p of pieces) {
        const age = elapsedMs / 1000 - p.start;
        if (age < 0) continue;
        const progress = Math.min(age / p.travel, 1);
        const dx = Math.cos(p.angle);
        const dy = Math.sin(p.angle);
        const size = p.size * (compact ? 0.75 : 1);
        const radius = Math.hypot(width, height) / 2;
        const distance = radius * p.reach * (1 - (1 - progress) ** 2);
        const flutter = Math.sin(age * 2 + p.phase) * size * 0.4 * Math.sin(progress * Math.PI);
        const x = width / 2 + dx * distance - dy * flutter;
        const y = height / 2 + dy * distance + dx * flutter;

        ctx.save();
        ctx.globalAlpha = Math.min(age / 0.15, 1) * (1 - Math.max(0, (progress - 0.88) / 0.12));
        ctx.translate(x, y);
        ctx.rotate(p.phase + p.spin * age);
        ctx.scale(size, size);
        ctx.fillStyle = p.color;
        if (p.ribbon) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 0.065;
          ctx.lineCap = "round";
          ctx.stroke(streamers[p.shape]);
        } else {
          ctx.scale(0.3 + 0.7 * Math.abs(Math.cos(age * 3 + p.phase)), 1);
          ctx.fillRect(-0.5, -0.5, 1, p.shape === 1 ? 1.3 : 1);
        }
        ctx.restore();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);
  return <canvas ref={canvasRef} className={styles.confetti} aria-hidden="true" />;
}

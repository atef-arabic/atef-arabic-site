import { useEffect, useRef } from "react";

const LETTERS = ["ع", "ا", "ط", "ف", "ض", "ب", "ن", "ح", "و", "ل", "م", "ق", "ص", "ر", "س", "ك"];

/** Decorative constellation, redrawn on resize instead of continuously. */
export function NetworkCanvas({ density = 70, className = "" }: { density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width: w, height: h } = entry.contentRect;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((density * w * h) / 840_000);
      const points = Array.from({ length: Math.max(20, Math.min(count, 100)) }, () => ({ x: Math.random() * w, y: Math.random() * h }));
      const max = Math.min(160, w / 5);
      ctx.font = "600 15px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      points.forEach((a, i) => {
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j]!;
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance >= max) continue;
          ctx.strokeStyle = `rgba(255,255,255,${(1 - distance / max) * 0.28})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        if (i % 7 === 0) ctx.fillText(LETTERS[i % LETTERS.length]!, a.x, a.y);
        else { ctx.beginPath(); ctx.arc(a.x, a.y, 1.2, 0, Math.PI * 2); ctx.fill(); }
      });
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [density]);

  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden />;
}

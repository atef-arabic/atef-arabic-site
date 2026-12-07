import { motion } from "motion/react";
import { Loader2, X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "../lib/utils";

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("size-4 animate-spin", className)} />;
}

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((i) => (
          <motion.span
            key={i}
            className="block size-3 bg-crimson"
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  );
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function PageHead({ label, title, children }: { label: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="border-b border-line">
      <div className="wrap grid gap-6 py-12 md:grid-cols-12 md:py-16">
        <Reveal className="md:col-span-7">
          <div className="label mb-3 flex items-center gap-2">
            <span className="inline-block size-2 bg-crimson" /> {label}
          </div>
          <h1 className="text-[34px] font-extrabold md:text-[52px]">{title}</h1>
        </Reveal>
        {children && (
          <Reveal delay={0.1} className="self-end text-[15px] text-mute md:col-span-5">
            {children}
          </Reveal>
        )}
      </div>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border border-dashed border-input px-6 py-14 text-center">
      <div className="mx-auto mb-4 grid w-fit grid-cols-3 gap-1">
        {Array.from({ length: 9 }).map((_, i) => (
          <span key={i} className={cn("block size-2.5", i % 4 === 0 ? "bg-heat-3" : "bg-heat-1")} />
        ))}
      </div>
      <div className="font-display text-lg font-bold">{title}</div>
      {children && <div className="mt-1 text-[14px] text-mute">{children}</div>}
    </div>
  );
}

export function ErrorBox({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <div className="border-r-2 border-crimson bg-heat-1 px-3 py-2 text-[14px] text-crimson-deep">
      {(error as { message?: string })?.message || String(error)}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 md:p-10">
      <button type="button" aria-label="إغلاق" tabIndex={-1} className="fixed inset-0 cursor-default bg-ink/60" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn("relative w-full border border-ink bg-white", wide ? "max-w-3xl" : "max-w-xl")}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="btn-ghost btn-sm" aria-label="إغلاق">
            <X className="size-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </motion.div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[12px] text-mute">{hint}</span>}
    </label>
  );
}

export function HeatBar({ value }: { value: number }) {
  const cells = 20;
  const on = Math.round((value / 100) * cells);
  return (
    <div className="flex gap-[3px]" dir="rtl">
      {Array.from({ length: cells }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "block h-3 flex-1",
            i < on ? (i < cells * 0.4 ? "bg-heat-2" : i < cells * 0.75 ? "bg-heat-3" : "bg-heat-4") : "bg-bone",
          )}
        />
      ))}
    </div>
  );
}

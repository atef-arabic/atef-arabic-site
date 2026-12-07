import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Bell, BookOpen, ClipboardList, Database, LayoutGrid, Users } from "lucide-react";
import { AdminRoute, Shell } from "./layout";
import { Reveal } from "./common";
import { cn } from "../lib/utils";
import { useSeo } from "../hooks/use-seo";

const NAV = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutGrid, exact: true },
  { href: "/admin/subscriptions", label: "طلبات الاشتراك", icon: Bell },
  { href: "/admin/courses", label: "الكورسات والدروس", icon: BookOpen },
  { href: "/admin/exams", label: "الامتحانات", icon: ClipboardList },
  { href: "/admin/bank", label: "بنك الأسئلة", icon: Database },
  { href: "/admin/students", label: "الطلاب", icon: Users },
];

export function AdminFrame({
  title,
  label = "لوحة التحكم",
  actions,
  children,
}: {
  title: ReactNode;
  label?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  useSeo(label, undefined, { noindex: true });
  const [loc] = useLocation();
  return (
    <AdminRoute>
      <Shell>
        <div className="border-b border-line bg-bone">
          <div className="wrap flex gap-1 overflow-x-auto py-2">
            {NAV.map((i) => {
              const active = i.exact ? loc === i.href : loc.startsWith(i.href);
              return (
                <Link
                  key={i.href}
                  href={i.href}
                  className={cn(
                    "flex shrink-0 items-center gap-2 px-3 py-2 text-[14px] font-semibold transition-colors",
                    active ? "bg-ink text-white" : "text-mute hover:text-ink",
                  )}
                >
                  <i.icon className="size-4" /> {i.label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="wrap py-10">
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
            <div>
              <div className="label mb-2 flex items-center gap-2">
                <span className="inline-block size-2 bg-crimson" /> {label}
              </div>
              <h1 className="text-[28px] font-extrabold md:text-[38px]">{title}</h1>
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </Reveal>
          {children}
        </div>
      </Shell>
    </AdminRoute>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[14px]">
      <button aria-label="تبديل"
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative h-5 w-9 border border-ink transition-colors", checked ? "bg-ink" : "bg-white")}
      >
        <span
          className={cn(
            "absolute top-0.5 size-3.5 transition-all",
            checked ? "right-0.5 bg-white" : "right-[calc(100%-1rem)] bg-ink",
          )}
        />
      </button>
      {label}
    </label>
  );
}

export function Badge({ children, tone = "line" }: { children: ReactNode; tone?: "line" | "crimson" | "ink" }) {
  return (
    <span
      className={cn(
        "inline-block px-2 py-0.5 text-[12px] font-semibold",
        tone === "crimson" && "bg-heat-1 text-crimson-deep",
        tone === "ink" && "bg-ink text-white",
        tone === "line" && "border border-line text-mute",
      )}
    >
      {children}
    </span>
  );
}

export function confirmDelete(what: string) {
  return window.confirm(`متأكد إنك عايز تحذف ${what}؟ مش هينفع ترجعه.`);
}

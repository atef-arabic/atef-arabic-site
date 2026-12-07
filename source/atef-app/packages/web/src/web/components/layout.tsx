import { FaWhatsapp } from "react-icons/fa6";
import { whatsappLink, whatsappNumber } from "../lib/whatsapp";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { Link, Redirect, useLocation, useSearch } from "wouter";
import { LogOut, Menu, X } from "lucide-react";
import { authClient } from "../lib/auth";
import { useMe } from "../queries/me";
import { NetworkCanvas } from "./network-canvas";
import { PageLoader } from "./common";
import { SITE_NAME } from "../lib/brand";
import { cn } from "../lib/utils";

export function Wordmark({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("font-ruqaa leading-none whitespace-nowrap", light ? "text-white" : "text-ink", className)}>
      {SITE_NAME}<span aria-hidden="true" className="text-crimson">.</span>
    </span>
  );
}

const NAV = [
  { href: "/courses", label: "الكورسات" },
  { href: "/exams", label: "الامتحانات" },
  { href: "/bank", label: "بنك الأسئلة" },
  { href: "/access", label: "الاشتراك" },
  { href: "/ask", label: "اسأل عاطف" },
];

function NavLink({ href, children, dark, onClick }: { href: string; children: ReactNode; dark?: boolean; onClick?: () => void }) {
  const [loc] = useLocation();
  const active = loc === href || loc.startsWith(href + "/");
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "relative py-1 text-[14.5px] font-medium transition-colors",
        dark ? "text-white/75 hover:text-white" : "text-ink/70 hover:text-ink",
        active && (dark ? "text-white" : "text-ink"),
      )}
    >
      {children}
      {active && <span className="absolute -bottom-0.5 right-0 h-[2px] w-full bg-crimson" />}
    </Link>
  );
}

export function Header({ dark }: { dark?: boolean }) {
  const { session, me, isAdmin } = useMe();
  const [open, setOpen] = useState(false);
  const [loc, navigate] = useLocation();
  useEffect(() => setOpen(false), [loc]);

  const links = [...NAV, ...(session ? [{ href: "/me", label: "لوحتي" }] : []), ...(isAdmin ? [{ href: "/admin", label: "لوحة التحكم" }] : [])];

  const qc = useQueryClient();
  const signOut = async () => {
    await authClient.signOut();
    qc.clear();
    navigate("/");
  };

  return (
    <header className={cn("relative z-30", dark ? "text-white" : "border-b border-line bg-white")}>
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Link href="/" className="shrink-0">
          <Wordmark light={dark} className="text-[32px] xl:text-[38px]" />
        </Link>
        <nav className="hidden items-center gap-4 lg:flex xl:gap-7">
          {links.map((l) => (
            <NavLink key={l.href} href={l.href} dark={dark}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          {session ? (
            <>
              <Link href="/me" className="flex items-center gap-2">
                <Avatar name={me?.name ?? session.user.name} image={session.user.image} dark={dark} />
              </Link>
              <button onClick={signOut} className={cn("btn btn-sm", dark ? "text-white/70 hover:text-white" : "btn-ghost")} title="خروج">
                <LogOut className="size-4" />
              </button>
            </>
          ) : (
            <Link href="/sign-in" className={dark ? "btn-crimson btn-sm" : "btn-ink btn-sm"}>
              تسجيل الدخول
            </Link>
          )}
        </div>
        <button className="lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="القائمة">
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>
      {open && (
        <div className={cn("border-t lg:hidden", dark ? "border-white/10 bg-ink" : "border-line bg-white")}>
          <div className="wrap flex flex-col gap-3 py-5">
            {links.map((l) => (
              <NavLink key={l.href} href={l.href} dark={dark}>
                {l.label}
              </NavLink>
            ))}
            <div className="mt-2">
              {session ? (
                <button onClick={signOut} className={dark ? "btn-line-light btn-sm" : "btn-line btn-sm"}>
                  تسجيل الخروج
                </button>
              ) : (
                <Link href="/sign-in" className="btn-crimson btn-sm">
                  تسجيل الدخول
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function Avatar({ name, image, dark, size = 34 }: { name?: string | null; image?: string | null; dark?: boolean; size?: number }) {
  if (image) return <img src={image} alt="" style={{ width: size, height: size }} className="object-cover grayscale" />;
  return (
    <span
      style={{ width: size, height: size }}
      className={cn("flex items-center justify-center font-display text-[14px] font-bold", dark ? "bg-white text-ink" : "bg-ink text-white")}
    >
      {(name ?? "؟").trim().charAt(0)}
    </span>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-ink text-white">
      <NetworkCanvas density={40} className="absolute inset-0 h-full w-full opacity-60" />
      <div className="wrap relative grid gap-10 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Wordmark light className="text-[44px] sm:text-[54px]" />
          <p className="mt-4 max-w-sm text-[15px] text-white/65">
            منصة لتعليم اللغة العربية لكل المراحل — شرح بالفيديو، ملازم، امتحانات بتتصحح لوحدها، ومساعد ذكي للنحو والبلاغة.
          </p>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 border border-white/35 px-3 py-2 text-sm text-white hover:bg-white hover:text-ink">
            <FaWhatsapp className="size-5" /> واتساب الأستاذ عاطف <bdi>{whatsappNumber}</bdi>
          </a>
        </div>
        <div className="md:col-span-3">
          <div className="mb-3 text-[12px] font-semibold text-white/45">المنصة</div>
          <ul className="space-y-2 text-[14.5px]">
            {NAV.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-u text-white/80 hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-4">
          <div className="mb-3 text-[12px] font-semibold text-white/45">المراحل</div>
          <ul className="space-y-2 text-[14.5px] text-white/80">
            <li>المرحلة الابتدائية</li>
            <li>المرحلة الإعدادية</li>
            <li>المرحلة الثانوية</li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="wrap flex flex-col justify-between gap-2 py-5 text-[12.5px] text-white/45 md:flex-row">
          <span>© {new Date().getFullYear().toLocaleString("ar-EG", { useGrouping: false })} {SITE_NAME} — كل الحقوق محفوظة</span>
          <span>لغتنا الجميلة، خطوة بخطوة.</span>
        </div>
      </div>
    </footer>
  );
}

export function Shell({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col">
      {!dark && <Header />}
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function RouteNotice({ message, retry }: { message: string; retry?: () => void }) {
  return <Shell><div className="wrap py-16">
    <h1 className="text-2xl font-extrabold">{message}</h1>
    {retry && <button className="btn-ink mt-4" onClick={retry}>جرّب تاني</button>}
  </div></Shell>;
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, sessionPending, sessionError, retrySession } = useMe();
  const [loc] = useLocation();
  const search = useSearch();
  if (session) return <>{children}</>;
  if (sessionPending) return <PageLoader />;
  if (sessionError && sessionError.status !== 401) {
    return <RouteNotice message="مش قادرين نتحقق من تسجيل الدخول دلوقتي." retry={() => void retrySession()} />;
  }
  const next = `${loc}${search ? `?${search}` : ""}${window.location.hash}`;
  return <Redirect to={`/sign-in?next=${encodeURIComponent(next)}`} />;
}

function AdminAccess({ children }: { children: ReactNode }) {
  const { me, profilePending, profileError, retryProfile } = useMe();
  if (me?.role === "admin") return <>{children}</>;
  if (profilePending) return <PageLoader />;
  if (profileError && !me) return <RouteNotice message="مش قادرين نتحقق من صلاحيات الحساب دلوقتي." retry={() => void retryProfile()} />;
  return <RouteNotice message="الصفحة دي للإدارة فقط." />;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  return <ProtectedRoute><AdminAccess>{children}</AdminAccess></ProtectedRoute>;
}

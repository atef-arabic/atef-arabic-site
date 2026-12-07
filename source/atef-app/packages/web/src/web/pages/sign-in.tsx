import { useSeo } from "../hooks/use-seo";
import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { authClient, captureToken } from "../lib/auth";
import { NetworkCanvas } from "../components/network-canvas";
import { Wordmark } from "../components/layout";
import { ErrorBox, Field, Spinner } from "../components/common";
import { cn } from "../lib/utils";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.7 2.3 2.4 6.6 2.4 12s4.3 9.7 9.6 9.7c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
    </svg>
  );
}

export default function SignIn() {
  useSeo("تسجيل الدخول", "سجّل دخولك على منصة العاطف بحساب جوجل أو بالإيميل وتابع اشتراكك.");
  const search = useSearch();
  const requested = new URLSearchParams(search).get("next");
  const next = requested?.startsWith("/") && !requested.startsWith("//") && !requested.includes("\\") && !/\p{Cc}/u.test(requested) ? requested : "/me";
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data: session } = authClient.useSession();
  const [tab, setTab] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"google" | "email" | null>(null);

  useEffect(() => {
    if (session) {
      qc.invalidateQueries();
      navigate(next, { replace: true });
    }
  }, [session, next, navigate, qc]);

  const google = async () => {
    setError(null);
    setBusy("google");
    const r = await authClient.managedAuth.signIn({ provider: "google" });
    if (r.error && r.error.code !== "POPUP_CLOSED") setError(r.error.message ?? "تعذر تسجيل الدخول بجوجل");
    setBusy(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy("email");
    const fetchOptions = { onSuccess: captureToken };
    const r =
      tab === "in"
        ? await authClient.signIn.email({ email, password, fetchOptions })
        : await authClient.signUp.email({ email, password, name, fetchOptions });
    setBusy(null);
    if (r.error) {
      const code = r.error.code ?? "";
      setError(
        code.includes("INVALID_EMAIL_OR_PASSWORD")
          ? "الإيميل أو كلمة السر غلط"
          : code.includes("USER_ALREADY_EXISTS")
            ? "الإيميل ده متسجل قبل كده، سجل دخول"
            : code.includes("PASSWORD_TOO_SHORT")
              ? "كلمة السر لازم تكون ٨ حروف على الأقل"
              : code.includes("INVALID_EMAIL")
                ? "اكتب إيميل صحيح"
                : code.includes("PASSWORD_TOO_LONG")
                  ? "كلمة السر طويلة زيادة"
                  : "حصلت مشكلة، جرّب تاني",
      );
      return;
    }
    authClient.$store.notify("$sessionSignal");
  };

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink text-white md:block">
        <NetworkCanvas density={70} className="absolute inset-0 h-full w-full" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Link href="/">
            <Wordmark light className="text-[40px]" />
          </Link>
          <div>
            <p className="max-w-md font-display text-[30px] font-bold leading-[1.5]">
              «اللغة العربية ليست مادة تُحفظ، بل طريقة تفكير تُكتسب.»
            </p>
            <div className="mt-4 flex items-center gap-2 text-[14px] text-white/60">
              <span className="inline-block size-2 bg-crimson" /> أ. عاطف
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[400px]">
          <Link href="/" className="md:hidden">
            <Wordmark className="text-[40px]" />
          </Link>
          <h1 className="mt-6 text-[32px] font-extrabold md:mt-0">{tab === "in" ? "أهلًا بيك تاني" : "اعمل حسابك"}</h1>
          <p className="mt-1 text-[15px] text-mute">الحساب مجاني. فعّل كود الطلاب أو اشترك في الكورس اللي تختاره.</p>

          <button onClick={google} disabled={!!busy} className="btn-line mt-8 w-full">
            {busy === "google" ? <Spinner /> : <GoogleIcon />} المتابعة بحساب جوجل
          </button>

          <div className="my-6 flex items-center gap-3 text-[12px] text-mute">
            <span className="h-px flex-1 bg-line" /> أو بالإيميل <span className="h-px flex-1 bg-line" />
          </div>

          <div className="mb-5 grid grid-cols-2 border border-ink">
            {(["in", "up"] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  setError(null);
                }}
                className={cn("py-2 text-[14px] font-semibold", tab === t ? "bg-ink text-white" : "hover:bg-bone")}
              >
                {t === "in" ? "تسجيل دخول" : "حساب جديد"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            {tab === "up" && (
              <Field label="الاسم">
                <input aria-label="الاسم" className="field" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
              </Field>
            )}
            <Field label="الإيميل">
              <input aria-label="الإيميل" className="field" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Field label="كلمة السر">
              <input aria-label="كلمة السر"
                className="field"
                type="password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
            </Field>
            <ErrorBox error={error} />
            <button type="submit" disabled={!!busy} className="btn-ink w-full">
              {busy === "email" && <Spinner />} {tab === "in" ? "دخول" : "إنشاء الحساب"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

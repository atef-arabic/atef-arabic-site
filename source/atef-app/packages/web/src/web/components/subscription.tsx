import { useState } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle2, KeyRound, LockKeyhole } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { useMe } from "../queries/me";
import { useSubscriptionActions } from "../queries/subscriptions";
import { whatsappLink } from "../lib/whatsapp";
import { n } from "../lib/format";
import type { SubscriptionPlan } from "../../api/lib/subscription-term";
import { ErrorBox, Field, Spinner } from "./common";

export const paymentMethods = { instapay: "إنستا باي", vodafone: "فودافون كاش", other: "طريقة تانية" };
export const requestLabels = { pending: "قيد المراجعة", approved: "تم التفعيل", rejected: "الطلب مرفوض", expired: "الاشتراك انتهى" };
export const planLabels = { monthly: "شهري", annual: "سنوي" };
export const priceLabel = (price: number | null) => price === null ? "السعر على واتساب" : `${n(price)} جنيه مصري`;

export function StudentCodeForm() {
  const [code, setCode] = useState("");
  const { redeem } = useSubscriptionActions();
  if (redeem.isSuccess) return <output className="flex items-center gap-2 text-[14px] font-bold"><CheckCircle2 className="size-5" /> كل الكورسات اتفتحت لحسابك.</output>;
  return <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); redeem.mutate({ code }, { onSuccess: () => setCode("") }); }}>
    <Field label="كود الطلاب">
      <input aria-label="كود الطلاب" className="field" type="password" dir="ltr" autoComplete="off" autoCapitalize="none" spellCheck={false} required maxLength={80} value={code} onChange={(e) => setCode(e.target.value)} />
    </Field>
    <ErrorBox error={redeem.error} />
    <button className="btn-ink w-full" disabled={redeem.isPending}>{redeem.isPending ? <Spinner /> : <KeyRound className="size-4" />} فعّل الكود</button>
  </form>;
}

export function CourseSubscription({ id, title, monthlyPrice, annualPrice, status, pending }: {
  id: number;
  title: string;
  monthlyPrice: number | null;
  annualPrice: number | null;
  status: keyof typeof requestLabels | null;
  pending: { id: string; plan: SubscriptionPlan | null } | null;
}) {
  const { session, isLoading } = useMe();
  const search = useSearch();
  const returnTo = `/courses/${id}${search ? `?${search}` : ""}`;
  const { request } = useSubscriptionActions();
  const [plan, setPlan] = useState<SubscriptionPlan>("monthly");
  const activeRequest = pending;
  const wa = activeRequest ? whatsappLink(`السلام عليكم يا أستاذ عاطف، عايز أتابع اشتراك${activeRequest.plan ? ` ${planLabels[activeRequest.plan]}` : ""} في كورس «${title}». رقم الطلب: ${activeRequest.id}`) : null;
  return <div className="mt-5 space-y-4 border-t border-line pt-5">
    <h2 className="flex items-center gap-2 text-[17px] font-extrabold"><LockKeyhole className="size-4 text-crimson" /> اشتراك الكورس</h2>
    {activeRequest && wa ? <>
      <output className="block border-r-2 border-crimson bg-bone p-3 text-sm">طلبك قيد المراجعة. كمّل مع الأستاذ عاطف على واتساب لتنسيق التحويل. الكورس هيتفتح بعد تأكيد الاستلام.</output>
      <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ink w-full"><FaWhatsapp className="size-5" /> كمّل على واتساب</a>
    </> : <>
      <p className="text-[14px] text-mute">اختار المدة وقدّم طلب، وبعدها كمّل الدفع على واتساب. المدة بتبدأ من يوم الموافقة، والتجديد يدوي من غير خصم تلقائي.</p>
      {status === "rejected" && <p className="bg-heat-1 p-3 text-sm">الطلب السابق مرفوض. تقدر تقدّم طلب جديد.</p>}
      {status === "expired" && <p className="bg-bone p-3 text-sm">اشتراكك انتهى. اختار مدة وقدّم طلب تجديد.</p>}
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (session) request.mutate({ courseId: id, plan }); }}>
        <fieldset className="grid grid-cols-2 gap-2" disabled={request.isPending}>
          <legend className="sr-only">مدة الاشتراك</legend>
          {(["monthly", "annual"] as const).map((option) => <label key={option} aria-label={planLabels[option]} className="flex cursor-pointer items-start gap-2 border border-line p-3 has-[:checked]:border-ink has-[:checked]:bg-bone">
            <input aria-label={planLabels[option]} className="mt-1 accent-current" type="radio" name="plan" value={option} checked={plan === option} onChange={() => setPlan(option)} />
            <span><strong className="block text-sm">{planLabels[option]}</strong><span className="text-xs text-mute">{priceLabel(option === "monthly" ? monthlyPrice : annualPrice)}</span></span>
          </label>)}
        </fieldset>
        <ErrorBox error={request.error} />
        {session ? <button className="btn-crimson w-full" disabled={request.isPending}>{request.isPending && <Spinner />} {status === "expired" ? "قدّم طلب تجديد" : "قدّم طلب اشتراك"}</button>
          : !isLoading && <Link href={`/sign-in?next=${encodeURIComponent(returnTo)}`} className="btn-ink w-full">سجّل دخول لتقديم الطلب</Link>}
      </form>
    </>}
    {!isLoading && <Link href={session ? "/access" : "/sign-in?next=%2Faccess"} className="link-u inline-block text-[14px] font-semibold">معاك كود طلاب الأستاذ عاطف؟</Link>}
  </div>;
}

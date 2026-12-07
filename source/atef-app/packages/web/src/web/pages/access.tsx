import { Link } from "wouter";
import { KeyRound, LockKeyhole } from "lucide-react";
import { Shell } from "../components/layout";
import { ErrorBox, PageHead, Spinner } from "../components/common";
import { planLabels, requestLabels, StudentCodeForm } from "../components/subscription";
import { useMe } from "../queries/me";
import { useMySubscriptions, useSubscriptionStatus } from "../queries/subscriptions";
import { date } from "../lib/format";
import { useSeo } from "../hooks/use-seo";

function MyAccess() {
  const status = useSubscriptionStatus();
  if (status.isPending) return <Spinner />;
  if (status.error) return <ErrorBox error={status.error} />;
  if (status.data?.all) return <div className="bg-bone p-4"><output className="block font-bold">كل الكورسات متاحة لحسابك.</output><Link href="/courses" className="link-u mt-2 inline-block">افتح الكورسات</Link></div>;
  return <StudentCodeForm />;
}

function MyRequests() {
  const { data, isPending, error } = useMySubscriptions();
  if (isPending) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  if (!data?.length) return <p className="text-sm text-mute">لسه مفيش طلبات اشتراك.</p>;
  return <ul className="divide-y divide-line border-y border-line">{data.map((item) => <li key={item.id}>
    <Link href={`/courses/${item.courseId}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:text-crimson">
      <span><span className="font-semibold">{item.title}</span>{item.plan && <span className="block text-xs text-mute">{planLabels[item.plan]}{item.expiresAt && item.status === "approved" && ` · ساري لحد ${date(item.expiresAt)}`}</span>}</span>
      <span className="bg-bone px-2 py-1 text-xs">{requestLabels[item.status]}{item.status === "expired" && " · جدّد الاشتراك"}</span>
    </Link>
  </li>)}</ul>;
}

export default function Access() {
  useSeo("طرق الاشتراك في الكورسات");
  const { session, isLoading } = useMe();
  return <Shell>
    <PageHead label="الاشتراك" title="اختار طريقة دخولك للكورسات.">كود طلاب الأستاذ عاطف بيفتح كل الكورسات مجانًا. الاشتراك من غير كود بيكون لكل كورس على حدة.</PageHead>
    <div className="wrap grid gap-6 py-10 md:grid-cols-2">
      <section className="border border-ink p-5 sm:p-7">
        <KeyRound className="mb-4 size-6 text-crimson" />
        <div className="label mb-1">مجانًا لطلابي</div>
        <h2 className="mb-2 text-2xl font-extrabold">تفعيل كود الطلاب</h2>
        <p className="mb-5 text-sm text-mute">لو بتاخد دروس مع الأستاذ عاطف، فعّل الكود اللي استلمته منه مرة واحدة على حسابك.</p>
        {isLoading ? <Spinner /> : session ? <MyAccess /> : <Link href="/sign-in?next=%2Faccess" className="btn-ink">سجّل دخول لتفعيل الكود</Link>}
      </section>
      <section className="border border-line p-5 sm:p-7">
        <LockKeyhole className="mb-4 size-6 text-crimson" />
        <div className="label mb-1">اشتراك مدفوع</div>
        <h2 className="mb-2 text-2xl font-extrabold">اشترك في كورس</h2>
        <p className="mb-5 text-sm text-mute">اختار الكورس ومدة الاشتراك (شهري أو سنوي)، وقدّم طلب من صفحة الكورس. كمّل التحويل مع الأستاذ عاطف على واتساب وتابع حالة طلبك هنا.</p>
        <Link href="/courses" className="btn-line">تصفّح الكورسات</Link>
        {session && <div className="mt-6"><h3 className="mb-2 font-bold">طلباتك</h3><MyRequests /></div>}
      </section>
    </div>
  </Shell>;
}

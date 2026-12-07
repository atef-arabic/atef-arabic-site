import { PreviewEditor } from "../../components/preview-editor";
import { usePendingSubscriptions } from "../../queries/subscriptions";
import { Link } from "wouter";
import { ArrowLeft, Plus } from "lucide-react";
import { AdminFrame } from "../../components/admin-frame";
import { Empty, ErrorBox, PageLoader } from "../../components/common";
import { useAdminOverview } from "../../queries/admin";
import { date, heat, n, pct } from "../../lib/format";
import { cn } from "../../lib/utils";

function PendingAlert() {
  const { data } = usePendingSubscriptions();
  return <Link href="/admin/subscriptions" className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-line bg-bone p-4 font-bold">
    <span>{data ? `${n(data)} طلب اشتراك في انتظار المراجعة` : "طلبات الاشتراك"}</span><span className="link-u text-sm">افتح الطلبات</span>
  </Link>;
}

export default function AdminHome() {
  const { data, isLoading, error } = useAdminOverview();

  const stats = data
    ? [
        { k: "الطلاب", v: data.students, href: "/admin/students" },
        { k: "الكورسات", v: data.courses, href: "/admin/courses" },
        { k: "الدروس", v: data.lessons, href: "/admin/courses" },
        { k: "الامتحانات", v: data.exams, href: "/admin/exams" },
        { k: "أسئلة البنك", v: data.questions, href: "/admin/bank" },
        { k: "محاولات الحل", v: data.attempts, href: "/admin/students" },
      ]
    : [];

  return (
    <AdminFrame
      title="أهلًا يا أستاذ عاطف"
      actions={
        <>
          <Link href="/admin/courses?new=1" className="btn-ink btn-sm">
            <Plus className="size-4" /> كورس جديد
          </Link>
          <Link href="/admin/exams?new=1" className="btn-line btn-sm">
            <Plus className="size-4" /> امتحان جديد
          </Link>
        </>
      }
    >
      <PendingAlert />
      <PreviewEditor />
      <ErrorBox error={error} />
      {isLoading || !data ? (
        <PageLoader />
      ) : (
        <div className="space-y-12">
          <div className="grid grid-cols-2 border-t border-r border-line md:grid-cols-3 lg:grid-cols-6">
            {stats.map((s) => (
              <Link key={s.k} href={s.href} className="group border-b border-l border-line p-5 transition-colors hover:bg-bone">
                <div className="font-display text-[36px] font-extrabold leading-none">{n(s.v)}</div>
                <div className="mt-2 text-[14px] text-mute group-hover:text-ink">{s.k}</div>
              </Link>
            ))}
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="label mb-3">متوسط درجات الطلاب</div>
              <div className="flex items-end gap-3">
                <span className="font-display text-[88px] font-extrabold leading-none text-crimson">{n(data.average)}</span>
                <span className="mb-3 text-2xl font-bold">٪</span>
              </div>
              <p className="mt-3 text-[14px] text-mute">محسوب من كل محاولات الامتحانات على المنصة.</p>
            </div>
            <div className="lg:col-span-8">
              <div className="label mb-3">آخر محاولات الطلاب</div>
              {data.recent.length === 0 ? (
                <Empty title="لسه مفيش محاولات">أول ما طالب يحل امتحان هتظهر نتيجته هنا.</Empty>
              ) : (
                <div className="divide-y divide-line border-y border-line">
                  {data.recent.map((r) => {
                    const p = pct(r.score, r.total);
                    return (
                      <Link
                        key={r.id}
                        href={`/admin/students/${r.userId}`}
                        className="flex items-center gap-4 py-3 transition-colors hover:bg-bone"
                      >
                        <span className={cn("grid size-12 shrink-0 place-items-center font-display font-bold", heat(p))}>
                          {n(p)}٪
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-semibold">{r.userName}</div>
                          <div className="truncate text-[13px] text-mute">
                            {r.examTitle} — {n(r.score)} من {n(r.total)}
                          </div>
                        </div>
                        <span className="hidden text-[13px] text-mute sm:block">{date(r.createdAt)}</span>
                        <ArrowLeft className="size-4 text-mute" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminFrame>
  );
}

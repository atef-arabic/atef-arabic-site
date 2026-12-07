import { Link, useLocation, useSearch } from "wouter";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Shell } from "../components/layout";
import { Empty, ErrorBox, PageHead, PageLoader, Reveal } from "../components/common";
import { useCourses } from "../queries/catalog";
import { BRANCHES, STAGES, branchName, n, stageShort } from "../lib/format";
import { cn } from "../lib/utils";
import { useSeo } from "../hooks/use-seo";

export function FilterBar({ base }: { base: string }) {
  const params = new URLSearchParams(useSearch());
  const [, navigate] = useLocation();
  const stage = params.get("stage") ?? "";
  const branch = params.get("branch") ?? "";
  const go = (s: string, b: string) => {
    const p = new URLSearchParams();
    if (s) p.set("stage", s);
    if (b) p.set("branch", b);
    navigate(`${base}${p.toString() ? `?${p}` : ""}`);
  };
  return (
    <div className="border-b border-line">
      <div className="wrap">
        <div className="flex gap-0 overflow-x-auto border-b border-line">
          {[{ id: "", short: "كل المراحل" }, ...STAGES].map((s) => (
            <button
              key={s.id}
              onClick={() => go(s.id, branch)}
              className={cn(
                "relative shrink-0 px-5 py-4 font-display text-[15px] font-bold transition-colors",
                stage === s.id ? "text-ink" : "text-mute hover:text-ink",
              )}
            >
              {s.short}
              {stage === s.id && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-crimson" />}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 py-4">
          {[{ id: "", name: "كل الفروع" }, ...BRANCHES].map((b) => (
            <button
              key={b.id}
              onClick={() => go(stage, b.id)}
              className={cn(
                "border px-3 py-1 text-[13px] font-medium transition-colors",
                branch === b.id ? "border-ink bg-ink text-white" : "border-line hover:border-ink",
              )}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function useFilters() {
  const params = new URLSearchParams(useSearch());
  return { stage: params.get("stage") || undefined, branch: params.get("branch") || undefined };
}

export default function Courses() {
  const { stage, branch } = useFilters();
  const { data, isLoading, error } = useCourses(stage, branch);
  useSeo("كورسات اللغة العربية", "كورسات نحو وبلاغة وأدب ونصوص وقراءة لكل المراحل: ابتدائي وإعدادي وثانوي — شرح بالفيديو وملازم PDF.");
  return (
    <Shell>
      <PageHead label="الكورسات" title="كل الشرح، متقسم على مراحلك وفروع اللغة.">
        اختار المرحلة والفرع، وادخل على الكورس تلاقي الدروس بالترتيب — فيديو وملزمة وامتحان لكل درس.
      </PageHead>
      <div className="wrap flex flex-wrap items-center justify-between gap-3 py-4">
        <p className="text-sm text-mute">مجانًا لطلاب الأستاذ عاطف بالكود، أو اشتراك مدفوع لكل كورس.</p>
        <Link href="/access" className="btn-line btn-sm">فعّل الكود أو تابع اشتراكك</Link>
      </div>
      <FilterBar base="/courses" />
      <div className="wrap py-10">
        <ErrorBox error={error} />
        {isLoading ? (
          <PageLoader />
        ) : !data?.length ? (
          <Empty title="لسه مفيش كورسات هنا">جرب مرحلة أو فرع تاني، أو ارجع قريب — المحتوى بينزل باستمرار.</Empty>
        ) : (
          <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {data.map((c, i) => (
              <Reveal key={c.id} delay={Math.min(i, 8) * 0.04} className="bg-white">
                <Link href={`/courses/${c.id}`} className="group flex h-full flex-col">
                  <div className="relative aspect-[16/9] overflow-hidden bg-ink">
                    {c.coverUrl ? (
                      <img src={c.coverUrl} alt="" className="h-full w-full object-cover grayscale transition duration-500 group-hover:scale-[1.03] group-hover:grayscale-0" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="font-ruqaa text-[64px] text-white/90" style={{ fontFamily: "var(--font-ruqaa)" }}>
                          {branchName(c.branch)}
                        </span>
                      </div>
                    )}
                    <span className="absolute right-0 top-0 bg-crimson px-2.5 py-1 text-[12px] font-semibold text-white">
                      {stageShort(c.stage)}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="text-[12px] font-semibold text-mute">{branchName(c.branch)}</div>
                    <h3 className="mt-1 text-[20px] font-bold group-hover:text-crimson">{c.title}</h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-[14px] text-mute">{c.description}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-line pt-3 text-[13px]">
                      <span className="flex items-center gap-1.5">
                        <BookOpen className="size-4" /> {n(c.lessonCount)} درس
                      </span>
                      <span className="flex items-center gap-1 font-semibold">
                        تفاصيل الكورس <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}

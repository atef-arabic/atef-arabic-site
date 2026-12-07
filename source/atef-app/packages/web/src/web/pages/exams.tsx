import { Link } from "wouter";
import { ArrowLeft, Clock, FileText, ListChecks } from "lucide-react";
import { Shell } from "../components/layout";
import { Empty, ErrorBox, PageHead, PageLoader, Reveal } from "../components/common";
import { FilterBar, useFilters } from "./courses";
import { useExams } from "../queries/exams";
import { branchName, heat, n, pct, stageShort } from "../lib/format";
import { cn } from "../lib/utils";
import { useSeo } from "../hooks/use-seo";

export default function Exams() {
  const { stage, branch } = useFilters();
  const { data, isLoading, error } = useExams(stage, branch);
  useSeo("امتحانات لغة عربية أونلاين", "امتحانات لغة عربية أونلاين بتتصحح فورًا وتعرف درجتك على طول — لكل المراحل والفروع.");
  return (
    <Shell>
      <PageHead label="الامتحانات" title="امتحن نفسك، واعرف نتيجتك في ساعتها.">
        الامتحانات الأونلاين بتتصحح فورًا، ونماذج PDF تقدر تفتحها وتطبعها للحل على الورق.
      </PageHead>
      <FilterBar base="/exams" />
      <div className="wrap py-10">
        <ErrorBox error={error} />
        {isLoading ? (
          <PageLoader />
        ) : !data?.length ? (
          <Empty title="مفيش امتحانات هنا لسه">جرب مرحلة أو فرع تاني.</Empty>
        ) : (
          <div className="border-t border-ink">
            {data.map((e, i) => {
              const p = e.best ? pct(e.best.score, e.best.total) : null;
              return (
                <Reveal key={e.id} delay={Math.min(i, 8) * 0.04}>
                  <Link
                    href={`/exams/${e.id}`}
                    className="group grid items-center gap-4 border-b border-line py-5 md:grid-cols-[1fr_auto_auto_auto]"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[12px] font-semibold text-mute">
                        <span className="bg-ink px-2 py-0.5 text-white">{stageShort(e.stage)}</span> {e.isPdf ? "نموذج شامل · PDF" : branchName(e.branch)}
                      </div>
                      <h3 className="mt-2 text-[20px] font-bold group-hover:text-crimson">{e.title}</h3>
                      {e.description && <p className="mt-1 line-clamp-1 text-[14px] text-mute">{e.description}</p>}
                    </div>
                    {e.isPdf ? <><span className="flex items-center gap-2 text-sm text-mute"><FileText className="size-4" /> للطباعة</span><span /></> : <>
                    <div className="flex gap-5 text-[13.5px] text-mute">
                      <span className="flex items-center gap-1.5">
                        <ListChecks className="size-4" /> {n(e.questionCount)} سؤال
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="size-4" /> {e.durationMinutes > 0 ? `${n(e.durationMinutes)} دقيقة` : "بدون مؤقت"}
                      </span>
                    </div>
                    <div className="w-20 text-center">
                      {p !== null ? (
                        <span className={cn("inline-block px-2 py-1 font-display text-[14px] font-bold", heat(p))}>{n(p)}٪</span>
                      ) : (
                        <span className="text-[12px] text-mute">لسه</span>
                      )}
                    </div>
                    </>}
                    <span className="btn-line btn-sm group-hover:bg-ink group-hover:text-white">
                      {e.isPdf ? "افتح النموذج" : p !== null ? "أعد الامتحان" : "ابدأ"} <ArrowLeft className="size-4" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </Shell>
  );
}

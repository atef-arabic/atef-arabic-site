import { Link } from "wouter";
import { Check, FileText, PenLine, RotateCcw, X } from "lucide-react";
import { HeatBar, Reveal } from "./common";
import { n, pct } from "../lib/format";
import { cn } from "../lib/utils";

export type ReviewItem = {
  id: number;
  text: string;
  section: string;
  passage: string;
  type: string;
  response: string | null;
  options: string[];
  chosen: number | null;
  correctIndex: number;
  correct: boolean;
  explanation: string;
};

function verdict(p: number) {
  if (p >= 90) return "ممتاز! مستواك عالي جدًا.";
  if (p >= 75) return "جيد جدًا — كمّل كده.";
  if (p >= 50) return "كويس، بس محتاج تراجع شوية.";
  return "محتاج تذاكر الدرس تاني وترجع تمتحن.";
}

export function ResultView({
  title,
  score,
  total,
  review,
  retryHref,
  onRetry,
  pdfUrl,
}: {
  title: string;
  score: number;
  total: number;
  review: ReviewItem[];
  retryHref?: string;
  onRetry?: () => void;
  pdfUrl?: string | null;
}) {
  const p = pct(score, total);
  const hasManual = review.some((q) => q.type !== "mcq" && q.type !== "tf");
  return (
    <div>
      <section className="bg-ink text-white">
        <div className="wrap grid gap-8 py-12 md:grid-cols-12 md:py-16">
          <Reveal className="md:col-span-7">
            <div className="mb-2 text-[13px] text-white/55">نتيجة امتحان</div>
            <h1 className="text-[28px] font-extrabold md:text-[38px]">{title}</h1>
            <p className="mt-3 text-[17px] text-white/70">{hasManual ? "الدرجة للأسئلة المصححة تلقائيًا فقط. باقي الإجابات تقدر تراجعها تحت." : verdict(p)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {onRetry && (
                <button onClick={onRetry} className="btn-crimson">
                  <RotateCcw className="size-4" /> أعد الامتحان
                </button>
              )}
              {retryHref && (
                <Link href={retryHref} className="btn-crimson">
                  <RotateCcw className="size-4" /> أعد الامتحان
                </Link>
              )}
              {pdfUrl && <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-line-light"><FileText className="size-4" /> افتح النموذج PDF</a>}
              <Link href="/me" className="btn-line-light">
                لوحتي
              </Link>
            </div>
          </Reveal>
          {total > 0 && <Reveal delay={0.1} className="md:col-span-4 md:col-start-9">
            <div className="font-display text-[96px] font-extrabold leading-none text-crimson">{n(p)}٪</div>
            <div className="mt-2 text-[16px]">
              {n(score)} من {n(total)} إجابة صحيحة
            </div>
            <div className="mt-4">
              <HeatBar value={p} />
            </div>
          </Reveal>}
        </div>
      </section>
      <section className="wrap py-12">
        <h2 className="mb-6 text-[24px] font-extrabold">مراجعة الإجابات</h2>
        <ol className="space-y-6">
          {review.map((q, i) => {
            const manual = q.type !== "mcq" && q.type !== "tf";
            return <li key={q.id} className={cn("border p-4 sm:p-5", manual || q.correct ? "border-line" : "border-crimson")}>
              {q.section && (q.section !== review[i - 1]?.section || q.passage !== review[i - 1]?.passage) && (
                <div className="mb-4 bg-bone p-3">
                  <h3 className="font-bold text-crimson-deep">{q.section}</h3>
                  {q.passage && <p className="whitespace-pre-line leading-relaxed">{q.passage}</p>}
                </div>
              )}
              <div className="flex items-start gap-3">
                <span className={cn("flex size-8 shrink-0 items-center justify-center", manual ? "bg-bone text-ink" : q.correct ? "bg-ink text-white" : "bg-crimson text-white")}>
                  {manual ? <PenLine className="size-4" /> : q.correct ? <Check className="size-4" /> : <X className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] text-mute">سؤال {n(i + 1)}</div>
                  <div className="mt-1 whitespace-pre-line text-[17px] font-semibold">{q.text}</div>
                  {manual && <div className="mt-2 text-sm text-mute">{q.type === "ungraded" ? "سؤال غير محسوب في الدرجة" : "مراجعة ذاتية · بدون درجة"}</div>}
                  {q.type === "written" && <div className="mt-3 whitespace-pre-wrap break-words text-sm"><b>إجابتك: </b>{q.response ?? "ما جاوبتش على السؤال ده"}</div>}
                  {q.type === "handwriting" && <div className="mt-3 text-sm">{q.chosen === null ? "ما علّمتش إنك كتبت الإجابة" : "علّمت إنك كتبت الإجابة على الورق"}</div>}
                  {q.options.length > 0 && <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {q.options.map((o, oi) => (
                      <li
                        key={oi}
                        className={cn(
                          "flex items-center gap-2 border px-3 py-2 text-[15px]",
                          oi === q.correctIndex
                            ? "border-ink bg-ink text-white"
                            : oi === q.chosen
                              ? manual ? "border-ink bg-bone text-ink" : "border-crimson bg-heat-1 text-crimson-deep line-through"
                              : "border-line text-mute",
                        )}
                      >
                        {oi === q.correctIndex && <Check className="size-4 shrink-0" />}
                        {!manual && oi === q.chosen && oi !== q.correctIndex && <X className="size-4 shrink-0" />}
                        {o}
                      </li>
                    ))}
                  </ul>}
                  {q.options.length > 0 && q.chosen === null && <div className="mt-2 text-[13px] text-crimson">ما جاوبتش على السؤال ده</div>}
                  {q.explanation && (
                    <div className="mt-4 whitespace-pre-line border-r-2 border-crimson bg-bone px-3 py-2 text-[14.5px]">
                      <span className="font-bold">{q.type === "written" ? "الإجابة النموذجية أو معايير التصحيح: " : q.type === "handwriting" ? "معايير المراجعة: " : "الشرح: "}</span>
                      {q.explanation}
                    </div>
                  )}
                </div>
              </div>
            </li>;
          })}
        </ol>
      </section>
    </div>
  );
}

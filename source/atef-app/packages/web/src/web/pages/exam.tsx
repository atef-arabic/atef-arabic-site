import { useSeo } from "../hooks/use-seo";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { Clock, FileText, Send } from "lucide-react";
import { Shell } from "../components/layout";
import { ErrorBox, PageLoader, Spinner } from "../components/common";
import { ResultView } from "../components/review";
import { useSubmitExam, useTakeExam } from "../queries/exams";
import { branchName, n, stageName } from "../lib/format";
import { cn } from "../lib/utils";

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${n(m)}:${r < 10 ? "٠" : ""}${n(r)}`;
};

export default function Exam() {
  useSeo("امتحان", undefined, { noindex: true });
  const { id } = useParams<{ id: string }>();
  const examId = Number(id);
  const { data, isLoading, error } = useTakeExam(examId);
  const submit = useSubmitExam();
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [left, setLeft] = useState(0);
  const startedAt = useRef(0);
  const sent = useRef(false);

  const doSubmit = useCallback(() => {
    if (sent.current) return;
    sent.current = true;
    submit.mutate(
      { id: examId, answers, durationSeconds: Math.round((Date.now() - startedAt.current) / 1000) },
      { onError: () => (sent.current = false) },
    );
  }, [answers, examId, submit]);

  const submitRef = useRef(doSubmit);
  submitRef.current = doSubmit;

  useEffect(() => {
    if (!started || submit.data || !data?.exam.durationMinutes) return;
    const t = setInterval(() => {
      const remain = Math.max(0, Math.round((startedAt.current + (data?.exam.durationMinutes ?? 0) * 60_000 - Date.now()) / 1000));
      setLeft(remain);
      if (remain <= 0) {
        clearInterval(t);
        submitRef.current();
      }
    }, 500);
    return () => clearInterval(t);
  }, [started, submit.data, data?.exam.durationMinutes]);

  const begin = () => {
    sent.current = false;
    submit.reset();
    setAnswers({});
    startedAt.current = Date.now();
    setLeft((data?.exam.durationMinutes ?? 0) * 60);
    setStarted(true);
    window.scrollTo({ top: 0 });
  };

  if (isLoading) return <Shell><PageLoader /></Shell>;
  if (error || !data)
    return (
      <Shell>
        <div className="wrap space-y-4 py-16">
          <ErrorBox error={error ?? "الامتحان مش موجود"} />
          {error && "status" in error && error.status === 403 && <Link href="/access" className="btn-line">تابع اشتراكك أو فعّل كود الطلاب</Link>}
        </div>
      </Shell>
    );

  const { exam, questions, pdfUrl } = data;

  if (pdfUrl) return (
    <Shell>
      <div className="wrap py-16">
        <Link href="/exams?stage=prep" className="link-u text-sm">الرجوع للامتحانات</Link>
        <div className="label mb-2 mt-6">نموذج استرشادي · PDF</div>
        <h1 className="text-3xl font-extrabold md:text-5xl">{exam.title}</h1>
        {exam.description && <p className="mt-3 text-mute">{exam.description}</p>}
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-crimson mt-6">
          <FileText className="size-5" /> افتح النموذج PDF
        </a>
      </div>
    </Shell>
  );

  if (submit.data)
    return (
      <Shell>
        <ResultView
          title={submit.data.examTitle}
          score={submit.data.score}
          total={submit.data.total}
          review={submit.data.review}
          pdfUrl={submit.data.pdfUrl}
          onRetry={begin}
        />
      </Shell>
    );

  const timed = exam.durationMinutes > 0;
  const hasWritten = questions.some((q) => q.type === "written" || q.type === "handwriting");

  if (!started)
    return (
      <Shell>
        <div className="wrap grid gap-10 py-16 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="label mb-3 flex items-center gap-2">
              <span className="inline-block size-2 bg-crimson" /> {stageName(exam.stage)} · {branchName(exam.branch)}
            </div>
            <h1 className="text-[34px] font-extrabold md:text-[48px]">{exam.title}</h1>
            {exam.description && <p className="mt-4 whitespace-pre-line text-[16px] text-mute">{exam.description}</p>}
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <div className="border border-ink">
              <div className="grid grid-cols-2 border-b border-ink">
                <div className="border-l border-ink p-5">
                  <div className="font-display text-[40px] font-extrabold leading-none">{n(questions.length)}</div>
                  <div className="text-[13px] text-mute">سؤال</div>
                </div>
                <div className="p-5">
                  {timed ? <><div className="font-display text-[40px] font-extrabold leading-none">{n(exam.durationMinutes)}</div>
                    <div className="text-[13px] text-mute">دقيقة</div></> : <div className="font-bold">بدون مؤقت</div>}
                </div>
              </div>
              <ul className="space-y-1.5 p-5 text-[14px] text-mute">
                {timed && <><li>• الوقت بيبدأ أول ما تدوس «ابدأ».</li>
                <li>• لو الوقت خلص، الامتحان بيتسلم لوحده.</li></>}
                <li>• النتيجة والإجابات بتظهر بعد التسليم.</li>
                {hasWritten && <li>• الأسئلة الكتابية للمراجعة مع نموذج الإجابة، ومش داخلة في درجة التصحيح التلقائي.</li>}
              </ul>
              <div className="p-5 pt-0">
                <button onClick={begin} className="btn-crimson w-full">
                  ابدأ الامتحان
                </button>
              </div>
            </div>
          </div>
        </div>
      </Shell>
    );

  const isAnswered = (id: number) => {
    const a = answers[String(id)];
    return typeof a === "string" ? a.trim().length > 0 : a !== undefined;
  };
  const answered = questions.filter((q) => isAnswered(q.id)).length;
  const low = left <= 60;

  return (
    <Shell>
      <div className="sticky top-0 z-20 border-b border-ink bg-white">
        <div className="wrap flex items-center justify-between gap-4 py-3">
          <div className="min-w-0">
            <div className="truncate font-bold">{exam.title}</div>
            <div className="text-[12.5px] text-mute">
              جاوبت {n(answered)} من {n(questions.length)}
            </div>
          </div>
          {timed && <div className={cn("flex items-center gap-2 px-3 py-1.5 font-display text-[20px] font-bold", low ? "bg-crimson text-white" : "bg-ink text-white")}>
            <Clock className="size-4" /> {fmt(left)}
          </div>}
        </div>
      </div>
      <div className="wrap grid gap-10 py-10 lg:grid-cols-12">
        <ol className="space-y-8 lg:col-span-8">
          {questions.map((q, i) => (
            <li key={q.id} id={`q-${q.id}`} className="scroll-mt-24 border-t border-ink pt-5">
              {q.section && (q.section !== questions[i - 1]?.section || q.passage !== questions[i - 1]?.passage) && (
                <div className="mb-5 border-r-2 border-crimson bg-bone p-4 sm:p-5">
                  <h2 className="mb-2 font-extrabold text-crimson-deep">{q.section}</h2>
                  {q.passage && <p className="whitespace-pre-line leading-relaxed">{q.passage}</p>}
                </div>
              )}
              <div className="text-[12px] font-semibold text-mute">سؤال {n(i + 1)}</div>
              <div className="mt-1 whitespace-pre-line text-[18px] font-semibold leading-[1.8]">{q.text}</div>
              {q.type === "written" ? (
                <textarea className="field mt-4 min-h-32" aria-label={`إجابة السؤال ${n(i + 1)}`} placeholder="اكتب إجابتك هنا" maxLength={6000} value={String(answers[String(q.id)] ?? "")}
                  onChange={(e) => setAnswers((a) => ({ ...a, [String(q.id)]: e.target.value }))} />
              ) : q.type === "handwriting" ? (
                <label className="mt-4 flex items-center gap-2 border border-line bg-bone p-3">
                  <input type="checkbox" aria-label={`كتبت إجابة السؤال ${n(i + 1)} على الورق`} checked={isAnswered(q.id)} onChange={(e) => {
                    const checked = e.target.checked;
                    setAnswers((a) => {
                      const next = { ...a };
                      if (checked) next[String(q.id)] = 0;
                      else delete next[String(q.id)];
                      return next;
                    });
                  }} /> كتبت الإجابة على الورق
                </label>
              ) : <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {q.options.map((o, oi) => {
                  const on = answers[String(q.id)] === oi;
                  return (
                    <button
                      key={oi}
                      aria-pressed={on}
                      onClick={() => setAnswers((a) => ({ ...a, [String(q.id)]: oi }))}
                      className={cn(
                        "flex items-center gap-3 border px-4 py-3 text-right text-[15.5px] transition-colors",
                        on ? "border-ink bg-ink text-white" : "border-line hover:border-ink",
                      )}
                    >
                      <span className={cn("flex size-6 shrink-0 items-center justify-center border text-[12px]", on ? "border-white" : "border-ink")}>
                        {"أبجدهو"[oi]}
                      </span>
                      {o}
                    </button>
                  );
                })}
              </div>}
            </li>
          ))}
        </ol>
        <aside className="lg:col-span-4">
          <div className="sticky top-24 border border-ink p-5">
            <div className="label mb-3">خريطة الأسئلة</div>
            <div className="grid grid-cols-8 gap-1">
              {questions.map((q, i) => (
                <a
                  key={q.id}
                  href={`#q-${q.id}`}
                  className={cn(
                    "flex aspect-square items-center justify-center text-[11px] font-bold",
                    isAnswered(q.id) ? "bg-crimson text-white" : "bg-bone",
                  )}
                >
                  {n(i + 1)}
                </a>
              ))}
            </div>
            <ErrorBox error={submit.error} />
            <button
              onClick={() => {
                if (answered < questions.length && !confirm("لسه في أسئلة ما جاوبتش عليها. تسلّم برضه؟")) return;
                doSubmit();
              }}
              disabled={submit.isPending}
              className="btn-ink mt-5 w-full"
            >
              {submit.isPending ? <Spinner /> : <Send className="size-4" />} سلّم الامتحان
            </button>
          </div>
        </aside>
      </div>
    </Shell>
  );
}

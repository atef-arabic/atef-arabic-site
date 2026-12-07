import { useEffect, useState } from "react";
import { Check, Shuffle, X } from "lucide-react";
import { Shell } from "../components/layout";
import { Empty, ErrorBox, Field, HeatBar, PageHead, Spinner } from "../components/common";
import { useBankStats, usePracticeMutation } from "../queries/exams";
import { BRANCHES, BANK_TOPICS, STAGES, TERMS, branchName, gradeName, gradesOf, n, pct, stageShort, termName, topicName } from "../lib/format";
import { cn } from "../lib/utils";
import { useSeo } from "../hooks/use-seo";

const SESSION_KEY = "atef.bank.v1";
type PracticeQuestion = Pick<NonNullable<ReturnType<typeof usePracticeMutation>["data"]>[number], "id" | "text" | "options" | "correctIndex" | "explanation" | "stage" | "branch" | "grade" | "term" | "topic">;
type BankSession = {
  stage: string; branch: string; grade: string; term?: number; topic: string; limit: number;
  picked: Record<number, number>; batch: PracticeQuestion[] | null;
};
function readBankSession(): BankSession | undefined {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return;
    const s = JSON.parse(raw) as BankSession;
    if (!s || ![s.stage, s.branch, s.grade, s.topic].every((v) => typeof v === "string") ||
        (s.term !== undefined && s.term !== 1 && s.term !== 2) || ![5, 10, 20, 30].includes(s.limit) ||
        !s.picked || typeof s.picked !== "object" || !Object.values(s.picked).every(Number.isInteger) ||
        (s.batch !== null && (!Array.isArray(s.batch) || !s.batch.every((q) => q && Number.isInteger(q.id) &&
          typeof q.text === "string" && Array.isArray(q.options) && q.options.every((o) => typeof o === "string"))))) return;
    return s;
  } catch { return; }
}

export default function Bank() {
  useSeo("بنك أسئلة اللغة العربية", "بنك أسئلة نحو وبلاغة وأدب بإجابات وتصحيح فوري — اتدرب على قد ما تحب.");
  const stats = useBankStats();
  const practice = usePracticeMutation();
  const [saved] = useState(readBankSession);
  const [stage, setStage] = useState(saved?.stage ?? "");
  const [branch, setBranch] = useState(saved?.branch ?? "");
  const [grade, setGrade] = useState(saved?.grade ?? "");
  const [term, setTerm] = useState(saved?.term);
  const [topic, setTopic] = useState(saved?.topic ?? "");
  const [limit, setLimit] = useState(saved?.limit ?? 10);
  const [picked, setPicked] = useState<Record<number, number>>(saved?.picked ?? {});
  const [batch, setBatch] = useState<PracticeQuestion[] | null>(saved?.batch ?? null);
  useEffect(() => {
    try { window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ stage, branch, grade, term, topic, limit, picked, batch })); }
    catch { /* Storage unavailable; practice is still usable. */ }
  }, [stage, branch, grade, term, topic, limit, picked, batch]);

  const total = stats.data?.reduce((a, r) => a + r.n, 0) ?? 0;
  const count = (s?: string, b?: string, g?: number, t?: number, k?: string) =>
    stats.data
      ?.filter((r) => (!s || r.stage === s) && (!b || r.branch === b) && (!g || r.grade === g || r.grade === null) && (!t || r.term === t) && (!k || r.topic === k))
      .reduce((a, r) => a + r.n, 0) ?? 0;
  const g = grade ? Number(grade) : undefined;

  const topics = BANK_TOPICS.map((item) => ({ ...item, count: count(stage, branch, g, term, item.id) })).filter((item) => item.count > 0);

  const start = () => {
    practice.mutate({ stage: stage || undefined, branch: branch || undefined, grade: stage ? g : undefined, term, topic: topic || undefined, limit }, {
      onSuccess: (questions) => { setPicked({}); setBatch(questions); },
    });
  };

  const qs = batch ?? [];
  const answered = qs.filter((q) => picked[q.id] !== undefined);
  const right = answered.filter((q) => picked[q.id] === q.correctIndex).length;

  return (
    <Shell>
      <PageHead label="بنك الأسئلة" title="تدريب حر — من غير وقت ومن غير ضغط.">
        اختار الترم والصف والموضوع وعدد الأسئلة، وجاوب. كل سؤال بيتصحح في ساعتها ومعاه الشرح. البنك فيه دلوقتي {n(total)} سؤال.
      </PageHead>
      <div className="wrap pt-8">
        <fieldset aria-label="الترم" className="grid max-w-xl grid-cols-3 border border-ink">
          {[{ id: undefined, name: "كل الأسئلة" }, ...TERMS].map((t) => (
            <button key={t.name} aria-pressed={term === t.id} disabled={practice.isPending} onClick={() => {
              if (t.id === term) return;
              setTerm(t.id);
              setTopic("");
              setPicked({});
              setBatch(null);
              practice.reset();
            }} className={cn("px-2 py-3 text-[13px] font-semibold sm:text-sm", term === t.id ? "bg-ink text-white" : "hover:bg-bone")}>
              {t.name}<span className="mt-0.5 block text-xs opacity-75">{n(count(undefined, undefined, undefined, t.id))} سؤال</span>
            </button>
          ))}
        </fieldset>
      </div>
      <div className="wrap grid gap-10 pb-10 pt-5 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-6 space-y-4 border border-ink p-5">
            <Field label="المرحلة">
              <select aria-label="المرحلة" className="field" value={stage} onChange={(e) => {
                  setStage(e.target.value);
                  setGrade("");
                  setTopic("");
                }}>
                <option value="">كل المراحل ({n(count(undefined, undefined, undefined, term))})</option>
                {STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.short} ({n(count(s.id, undefined, undefined, term))})
                  </option>
                ))}
              </select>
            </Field>
            {stage && (
              <Field label="الصف">
                <select aria-label="الصف" className="field" value={grade} onChange={(e) => { setGrade(e.target.value); setTopic(""); }}>
                  <option value="">كل الصفوف ({n(count(stage, undefined, undefined, term))})</option>
                  {gradesOf(stage).map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name} ({n(count(stage, undefined, x.id, term))})
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <Field label="الفرع">
              <select aria-label="الفرع" className="field" value={branch} onChange={(e) => { setBranch(e.target.value); setTopic(""); }}>
                <option value="">كل الفروع</option>
                {BRANCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({n(count(stage || undefined, b.id, g, term))})
                  </option>
                ))}
              </select>
            </Field>
            {topics.length > 0 && (
              <Field label="الموضوع">
                <select aria-label="الموضوع" className="field" value={topic} onChange={(e) => setTopic(e.target.value)}>
                  <option value="">كل الموضوعات</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({n(t.count)})
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <Field label="عدد الأسئلة">
              <div className="grid grid-cols-4 border border-ink">
                {[5, 10, 20, 30].map((v) => (
                  <button key={v} onClick={() => setLimit(v)} className={cn("py-2 text-[14px] font-semibold", limit === v ? "bg-ink text-white" : "hover:bg-bone")}>
                    {n(v)}
                  </button>
                ))}
              </div>
            </Field>
            <button onClick={start} disabled={practice.isPending} className="btn-crimson w-full">
              {practice.isPending ? <Spinner /> : <Shuffle className="size-4" />} {qs.length ? "أسئلة جديدة" : "ابدأ التدريب"}
            </button>
            {qs.length > 0 && (
              <div className="border-t border-line pt-4">
                <div className="mb-2 flex justify-between text-[14px]">
                  <span>
                    صح {n(right)} من {n(answered.length)}
                  </span>
                  <span className="font-bold text-crimson">{n(pct(right, answered.length))}٪</span>
                </div>
                <HeatBar value={pct(answered.length, qs.length)} />
                <div className="mt-1 text-[12px] text-mute">
                  جاوبت {n(answered.length)} من {n(qs.length)}
                </div>
              </div>
            )}
          </div>
        </aside>
        <div className="lg:col-span-8">
          <ErrorBox error={practice.error} />
          {batch === null ? (
            <Empty title="اختار وابدأ">الأسئلة هتظهر هنا.</Empty>
          ) : !qs.length ? (
            <Empty title="مفيش أسئلة بالاختيار ده">جرّب ترم أو صف أو موضوع تاني.</Empty>
          ) : (
            <ol className="space-y-8">
              {qs.map((q, i) => {
                const chosen = picked[q.id];
                const done = chosen !== undefined;
                return (
                  <li key={q.id} className="border-t border-ink pt-5">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-mute">
                      سؤال {n(i + 1)} · <span>{q.grade ? gradeName(q.stage, q.grade) : stageShort(q.stage)}</span> · <span>{branchName(q.branch)}</span>
                      {q.term && <span className="border border-line px-2">{termName(q.term)}</span>}
                      {q.topic && <span className="border border-line px-2">{topicName(q.topic)}</span>}
                    </div>
                    <div className="mt-1 whitespace-pre-line text-[18px] font-semibold">{q.text}</div>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {q.options.map((o, oi) => {
                        const isRight = oi === q.correctIndex;
                        return (
                          <button
                            key={oi}
                            disabled={done}
                            onClick={() => setPicked((p) => ({ ...p, [q.id]: oi }))}
                            className={cn(
                              "flex items-center gap-2 border px-4 py-3 text-right text-[15.5px] transition-colors",
                              !done && "border-line hover:border-ink",
                              done && isRight && "border-ink bg-ink text-white",
                              done && !isRight && oi === chosen && "border-crimson bg-heat-1 text-crimson-deep",
                              done && !isRight && oi !== chosen && "border-line text-mute",
                            )}
                          >
                            {done && isRight && <Check className="size-4 shrink-0" />}
                            {done && !isRight && oi === chosen && <X className="size-4 shrink-0" />}
                            {o}
                          </button>
                        );
                      })}
                    </div>
                    {done && (
                      <div className={cn("mt-3 px-3 py-2 text-[14.5px]", chosen === q.correctIndex ? "bg-bone" : "border-r-2 border-crimson bg-heat-1")}>
                        <span className="font-bold">{chosen === q.correctIndex ? "إجابة صحيحة! " : "إجابة غلط. "}</span>
                        {q.explanation}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </Shell>
  );
}

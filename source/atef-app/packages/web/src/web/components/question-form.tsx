import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { ErrorBox, Field, Spinner } from "./common";
import { Toggle } from "./admin-frame";
import { BRANCHES, PREP_TOPICS, PREP_ONE_TERM_ONE_TOPICS, PRIMARY_TOPICS, STAGES, TERMS, gradesOf } from "../lib/format";
import { cn } from "../lib/utils";

export type QuestionValue = {
  text: string;
  type: "mcq" | "tf" | "written" | "handwriting" | "ungraded";
  options: string[];
  correctIndex: number;
  explanation: string;
  stage: string;
  branch: string;
  grade?: number | null;
  term?: number | null;
  topic?: string | null;
  inBank: boolean;
};

export const emptyQuestion = (p?: Partial<QuestionValue>): QuestionValue => ({
  text: "",
  type: "mcq",
  options: ["", "", "", ""],
  correctIndex: 0,
  explanation: "",
  stage: "secondary",
  branch: "nahw",
  grade: null,
  term: null,
  topic: null,
  inBank: true,
  ...p,
});

export function QuestionForm({
  initial,
  onSubmit,
  pending,
  error,
  submitLabel = "حفظ السؤال",
  examOnly = false,
}: {
  initial: QuestionValue;
  onSubmit: (v: QuestionValue) => void;
  pending?: boolean;
  error?: unknown;
  submitLabel?: string;
  examOnly?: boolean;
}) {
  const [v, setV] = useState<QuestionValue>(initial);
  const set = <K extends keyof QuestionValue>(k: K, val: QuestionValue[K]) => setV((s) => ({ ...s, [k]: val }));

  const usesChoices = v.type === "mcq" || v.type === "tf" || v.type === "ungraded";
  const manual = v.type !== "mcq" && v.type !== "tf";
  const setType = (type: QuestionValue["type"]) =>
    setV((s) => ({
      ...s,
      type,
      options: type === "tf" ? ["صح", "خطأ"] : type === "written" || type === "handwriting" ? [] : s.options.length >= 2 && (s.type === "mcq" || s.type === "ungraded") ? s.options : ["", "", "", ""],
      correctIndex: type === "mcq" || type === "tf" ? 0 : -1,
      inBank: type === "mcq" || type === "tf" ? s.inBank : false,
    }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const options = v.options.map((o) => o.trim());
    onSubmit({ ...v, text: v.text.trim(), options });
  };

  const valid = v.text.trim().length >= 2 && (!usesChoices || (v.options.length >= 2 && v.options.every((o) => o.trim())))
    && (manual ? !!v.explanation.trim() : v.correctIndex >= 0 && v.correctIndex < v.options.length);

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid grid-cols-2 border border-ink">
        {(examOnly ? ["mcq", "tf", "written", "handwriting", "ungraded"] as const : ["mcq", "tf"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={cn("py-2 text-[14px] font-semibold", v.type === t ? "bg-ink text-white" : "hover:bg-bone")}
          >
            {({ mcq: "اختيار من متعدد", tf: "صح أو خطأ", written: "إجابة كتابية", handwriting: "خط على الورق", ungraded: "اختيارات بدون درجة" })[t]}
          </button>
        ))}
      </div>

      <Field label="نص السؤال">
        <textarea aria-label="نص السؤال" className="field min-h-24" value={v.text} onChange={(e) => set("text", e.target.value)} required />
      </Field>

      {usesChoices && <div>
        <div className="mb-1.5 text-[13px] font-semibold">{manual ? "الاختيارات" : "الاختيارات — اضغط على الدائرة لتحديد الإجابة الصحيحة"}</div>
        <div className="space-y-2">
          {v.options.map((o, i) => (
            <div key={i} className="flex items-center gap-2">
              {!manual && <button
                type="button"
                onClick={() => set("correctIndex", i)}
                aria-label="الإجابة الصحيحة"
                className={cn(
                  "grid size-8 shrink-0 place-items-center border transition-colors",
                  v.correctIndex === i ? "border-crimson bg-crimson text-white" : "border-input hover:border-ink",
                )}
              >
                {v.correctIndex === i && <Check className="size-4" />}
              </button>}
              <input aria-label="نص الاختيار"
                className="field"
                value={o}
                disabled={v.type === "tf"}
                placeholder={`الاختيار ${i + 1}`}
                onChange={(e) => set("options", v.options.map((x, j) => (j === i ? e.target.value : x)))}
              />
              {v.type !== "tf" && v.options.length > 2 && (
                <button
                  type="button"
                  className="text-mute hover:text-crimson"
                  aria-label="حذف الاختيار"
                  onClick={() =>
                    setV((s) => ({
                      ...s,
                      options: s.options.filter((_, j) => j !== i),
                      correctIndex: s.correctIndex === i ? 0 : s.correctIndex > i ? s.correctIndex - 1 : s.correctIndex,
                    }))
                  }
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        {v.type !== "tf" && v.options.length < 6 && (
          <button type="button" className="btn-ghost btn-sm mt-2" onClick={() => set("options", [...v.options, ""])}>
            <Plus className="size-4" /> اختيار جديد
          </button>
        )}
      </div>}

      <Field label={manual ? "الإجابة النموذجية أو معايير المراجعة" : "شرح الإجابة (يظهر للطالب بعد الحل)"}>
        <textarea aria-label="شرح الإجابة (يظهر للطالب بعد الحل)" className="field min-h-20" value={v.explanation} onChange={(e) => set("explanation", e.target.value)} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="المرحلة">
          <select className="field" value={v.stage} onChange={(e) => setV((s) => ({ ...s, stage: e.target.value, grade: null, topic: null }))}>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="الصف">
          <select
            className="field"
            value={v.grade ?? ""}
            onChange={(e) => set("grade", e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">كل صفوف المرحلة</option>
            {gradesOf(v.stage).map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="الفرع">
          <select className="field" value={v.branch} onChange={(e) => set("branch", e.target.value)}>
            {BRANCHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="الترم">
          <select aria-label="الترم" className="field" value={v.term ?? ""} onChange={(e) => set("term", e.target.value ? Number(e.target.value) : null)}>
            <option value="">من غير ترم محدد</option>
            {TERMS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
        <Field label="الموضوع">
          <select aria-label="الموضوع" className="field" value={v.topic ?? ""} onChange={(e) => set("topic", e.target.value || null)}>
            <option value="">من غير موضوع محدد</option>
            {(v.stage === "prep" ? [...PREP_TOPICS, ...PREP_ONE_TERM_ONE_TOPICS, ...PRIMARY_TOPICS.filter((t) => t.id === "hamza-alif" || t.id === "hamza-waw")] : v.stage === "primary" ? PRIMARY_TOPICS : []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
      </div>

      {!manual && <Toggle checked={v.inBank} onChange={(x) => set("inBank", x)} label="يظهر في بنك الأسئلة للتدريب" />}

      <ErrorBox error={error} />
      <button type="submit" className="btn-ink w-full" disabled={!valid || pending}>
        {pending && <Spinner />} {submitLabel}
      </button>
    </form>
  );
}

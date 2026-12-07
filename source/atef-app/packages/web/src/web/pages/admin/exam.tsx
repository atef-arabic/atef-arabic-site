import { useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowRight, Check, Database, Pencil, Plus, Unlink } from "lucide-react";
import { AdminFrame, Badge } from "../../components/admin-frame";
import { Empty, ErrorBox, Modal, PageLoader, Spinner } from "../../components/common";
import { QuestionForm, emptyQuestion, type QuestionValue } from "../../components/question-form";
import { ExamForm } from "./exams";
import { useAdminExam, useAdminMutations, useAdminQuestions } from "../../queries/admin";
import { BRANCHES, STAGES, branchName, gradeName, n, stageName, termName, topicName } from "../../lib/format";
import { cn } from "../../lib/utils";

type Q = QuestionValue & { id: number };

export function QuestionCard({ q, index, actions }: { q: Q; index?: number; actions?: React.ReactNode }) {
  return (
    <div className="flex gap-4 py-5">
      {index !== undefined && (
        <span className="w-8 shrink-0 font-display text-2xl font-extrabold text-crimson">{n(index + 1)}</span>
      )}
      <div className="min-w-0 flex-1">
        <div className="whitespace-pre-line font-semibold leading-relaxed">{q.text}</div>
        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {q.options.map((o, i) => (
            <div
              key={i}
              className={cn(
                "flex items-center gap-2 border px-3 py-1.5 text-[14px]",
                i === q.correctIndex ? "border-crimson bg-heat-1 font-semibold text-crimson-deep" : "border-line",
              )}
            >
              {i === q.correctIndex && <Check className="size-3.5 shrink-0" />} {o}
            </div>
          ))}
        </div>
        {q.explanation && <div className="mt-3 whitespace-pre-line border-r-2 border-crimson bg-bone p-3 text-sm"><b>الإجابة أو الشرح: </b>{q.explanation}</div>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Badge>{stageName(q.stage)}</Badge>
          {q.grade ? <Badge>{gradeName(q.stage, q.grade)}</Badge> : null}
          <Badge>{branchName(q.branch)}</Badge>
          {q.term && <Badge>{termName(q.term)}</Badge>}
          {q.topic && <Badge>{topicName(q.topic)}</Badge>}
          {q.inBank && <Badge tone="crimson">في البنك</Badge>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-col gap-1">{actions}</div>}
    </div>
  );
}

function AttachModal({ examId, stage, branch, exclude, onClose }: { examId: number; stage: string; branch: string; exclude: Set<number>; onClose: () => void }) {
  const [f, setF] = useState({ stage, branch: branch === "general" ? "" : branch, q: "" });
  const { data, isLoading } = useAdminQuestions(f);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const m = useAdminMutations();
  const list = (data ?? []).filter((q) => !exclude.has(q.id));
  const toggle = (id: number) =>
    setPicked((s) => {
      const x = new Set(s);
      if (x.has(id)) x.delete(id);
      else x.add(id);
      return x;
    });

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3">
        <select className="field" value={f.stage} onChange={(e) => setF({ ...f, stage: e.target.value })}>
          <option value="">كل المراحل</option>
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.short}
            </option>
          ))}
        </select>
        <select className="field" value={f.branch} onChange={(e) => setF({ ...f, branch: e.target.value })}>
          <option value="">كل الفروع</option>
          {BRANCHES.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <input aria-label="ابحث في نص السؤال" className="field" placeholder="ابحث في نص السؤال" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
      </div>
      <div className="max-h-[50vh] divide-y divide-line overflow-y-auto border-y border-line">
        {isLoading ? (
          <div className="py-10 text-center">
            <Spinner />
          </div>
        ) : list.length === 0 ? (
          <div className="py-10 text-center text-[14px] text-mute">مفيش أسئلة مطابقة في البنك.</div>
        ) : (
          list.map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={() => toggle(q.id)}
              className={cn("flex w-full items-start gap-3 px-2 py-3 text-right transition-colors", picked.has(q.id) ? "bg-heat-1" : "hover:bg-bone")}
            >
              <span
                className={cn(
                  "mt-0.5 grid size-5 shrink-0 place-items-center border",
                  picked.has(q.id) ? "border-crimson bg-crimson text-white" : "border-input",
                )}
              >
                {picked.has(q.id) && <Check className="size-3.5" />}
              </span>
              <span className="flex-1">
                <span className="block text-[14px] font-semibold">{q.text}</span>
                <span className="text-[12px] text-mute">
                  {stageName(q.stage)} · {branchName(q.branch)}
                </span>
              </span>
            </button>
          ))
        )}
      </div>
      <ErrorBox error={m.attachQuestions.error} />
      <button
        className="btn-ink w-full"
        disabled={!picked.size || m.attachQuestions.isPending}
        onClick={() => m.attachQuestions.mutate({ examId, questionIds: [...picked] }, { onSuccess: onClose })}
      >
        {m.attachQuestions.isPending && <Spinner />} إضافة {n(picked.size)} سؤال للامتحان
      </button>
    </div>
  );
}

export default function AdminExam() {
  const { id } = useParams<{ id: string }>();
  const examId = Number(id);
  const { data, isLoading, error } = useAdminExam(examId);
  const m = useAdminMutations();
  const [mode, setMode] = useState<null | "new" | "attach" | "exam" | { edit: Q }>(null);
  const close = () => setMode(null);
  const e = data?.exam;

  return (
    <AdminFrame
      label="امتحان"
      title={e?.title ?? "…"}
      actions={
        e && (
          <>
            <Link href="/admin/exams" className="btn-ghost btn-sm">
              <ArrowRight className="size-4" /> كل الامتحانات
            </Link>
            <button className="btn-line btn-sm" onClick={() => setMode("exam")}>
              <Pencil className="size-4" /> الإعدادات
            </button>
            <button className="btn-line btn-sm" onClick={() => setMode("attach")}>
              <Database className="size-4" /> من البنك
            </button>
            <button className="btn-ink btn-sm" onClick={() => setMode("new")}>
              <Plus className="size-4" /> سؤال جديد
            </button>
          </>
        )
      }
    >
      <ErrorBox error={error} />
      {isLoading || !data || !e ? (
        <PageLoader />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-2 text-[14px]">
            <Badge tone="ink">{stageName(e.stage)}</Badge>
            <Badge tone="crimson">{e.pdfKey && !data.questions.length ? "نموذج شامل · PDF" : branchName(e.branch)}</Badge>
            {!e.published && <Badge>مسودة</Badge>}
            <span className="text-mute">
              {e.pdfKey && !data.questions.length ? "للقراءة والطباعة" : `${n(data.questions.length)} سؤال · ${e.durationMinutes ? `${n(e.durationMinutes)} دقيقة` : "بدون مؤقت"}`}
            </span>
          </div>
          {e.pdfKey && <Link href={`/exams/${e.id}`} className="btn-line btn-sm mb-4">افتح صفحة النموذج</Link>}
          {data.questions.length === 0 ? (
            <Empty title="الامتحان لسه من غير أسئلة">اكتب أسئلة جديدة، أو اختار أسئلة جاهزة من البنك.</Empty>
          ) : (
            <div className="divide-y divide-line border-y border-line">
              {data.questions.map((q, i) => (
                <QuestionCard
                  key={q.id}
                  q={q as Q}
                  index={i}
                  actions={
                    <>
                      <button className="btn-ghost btn-sm" aria-label="تعديل" onClick={() => setMode({ edit: q as Q })}>
                        <Pencil className="size-4" />
                      </button>
                      <button
                        className="btn-ghost btn-sm hover:text-crimson"
                        aria-label="شيل من الامتحان"
                        title="شيل من الامتحان"
                        onClick={() => m.detachQuestion.mutate({ examId, questionId: q.id })}
                      >
                        <Unlink className="size-4" />
                      </button>
                    </>
                  }
                />
              ))}
            </div>
          )}

          <Modal open={mode === "new"} onClose={close} title="سؤال جديد" wide>
            {mode === "new" && (
              <QuestionForm
                examOnly
                initial={emptyQuestion({ stage: e.stage, branch: e.branch === "general" ? "nahw" : e.branch, inBank: !e.pdfKey, grade: e.pdfKey ? 3 : null, term: e.pdfKey ? 1 : null })}
                pending={m.addExamQuestion.isPending}
                error={m.addExamQuestion.error}
                submitLabel="إضافة للامتحان"
                onSubmit={(question) => m.addExamQuestion.mutate({ examId, question }, { onSuccess: close })}
              />
            )}
          </Modal>
          <Modal open={typeof mode === "object" && mode !== null} onClose={close} title="تعديل السؤال" wide>
            {typeof mode === "object" && mode !== null && (
              <QuestionForm
                examOnly
                initial={mode.edit}
                pending={m.updateQuestion.isPending}
                error={m.updateQuestion.error}
                onSubmit={(v) => m.updateQuestion.mutate({ ...v, id: mode.edit.id }, { onSuccess: close })}
              />
            )}
          </Modal>
          <Modal open={mode === "attach"} onClose={close} title="إضافة من بنك الأسئلة" wide>
            {mode === "attach" && (
              <AttachModal
                examId={examId}
                stage={e.stage}
                branch={e.branch}
                exclude={new Set(data.questions.map((q) => q.id))}
                onClose={close}
              />
            )}
          </Modal>
          <Modal open={mode === "exam"} onClose={close} title="إعدادات الامتحان" wide>
            {mode === "exam" && (
              <ExamForm
                initial={{
                  title: e.title,
                  description: e.description,
                  stage: e.stage,
                  branch: e.branch,
                  courseId: e.courseId,
                  lessonId: e.lessonId,
                  durationMinutes: e.durationMinutes,
                  published: e.published,
                }}
                pending={m.updateExam.isPending}
                error={m.updateExam.error}
                onSubmit={(v) => m.updateExam.mutate({ ...v, id: e.id }, { onSuccess: close })}
              />
            )}
          </Modal>
        </>
      )}
    </AdminFrame>
  );
}

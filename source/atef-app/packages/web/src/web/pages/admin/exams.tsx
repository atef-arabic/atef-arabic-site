import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Clock, ListChecks, Pencil, Plus, Trash2, Users } from "lucide-react";
import { AdminFrame, Badge, Toggle, confirmDelete } from "../../components/admin-frame";
import { Empty, ErrorBox, Field, Modal, PageLoader, Spinner } from "../../components/common";
import { useAdminCourses, useAdminExams, useAdminLessons, useAdminMutations } from "../../queries/admin";
import { BRANCHES, STAGES, branchName, n, stageShort } from "../../lib/format";

export type ExamValue = {
  title: string;
  description: string;
  stage: string;
  branch: string;
  courseId: number | null;
  lessonId: number | null;
  durationMinutes: number;
  published: boolean;
};

export const blankExam: ExamValue = {
  title: "",
  description: "",
  stage: "secondary",
  branch: "nahw",
  courseId: null,
  lessonId: null,
  durationMinutes: 20,
  published: true,
};

export function ExamForm({
  initial,
  onSubmit,
  pending,
  error,
}: {
  initial: ExamValue;
  onSubmit: (v: ExamValue) => void;
  pending?: boolean;
  error?: unknown;
}) {
  const [v, setV] = useState(initial);
  const set = <K extends keyof ExamValue>(k: K, val: ExamValue[K]) => setV((s) => ({ ...s, [k]: val }));
  const courses = useAdminCourses();
  const lessons = useAdminLessons();
  const courseLessons = (lessons.data ?? []).filter((l) => l.courseId === v.courseId);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(v);
      }}
    >
      <Field label="اسم الامتحان">
        <input aria-label="اسم الامتحان" className="field" value={v.title} onChange={(e) => set("title", e.target.value)} required minLength={2} />
      </Field>
      <Field label="تعليمات أو وصف">
        <textarea aria-label="تعليمات أو وصف" className="field min-h-20" value={v.description} onChange={(e) => set("description", e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="المرحلة">
          <select className="field" value={v.stage} onChange={(e) => set("stage", e.target.value)}>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="الفرع">
          <select className="field" value={v.branch} onChange={(e) => set("branch", e.target.value)}>
            {[...BRANCHES, { id: "general", name: "نموذج شامل" }].map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="المدة (بالدقائق، ٠ بدون مؤقت)">
          <input aria-label="المدة (بالدقائق)"
            type="number"
            min={0}
            max={300}
            className="field"
            value={v.durationMinutes}
            onChange={(e) => set("durationMinutes", Math.max(0, Number(e.target.value) || 0))}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="مربوط بكورس (اختياري)">
          <select
            className="field"
            value={v.courseId ?? ""}
            onChange={(e) => setV((s) => ({ ...s, courseId: e.target.value ? Number(e.target.value) : null, lessonId: null }))}
          >
            <option value="">— بدون —</option>
            {courses.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="مربوط بدرس (اختياري)">
          <select
            className="field"
            value={v.lessonId ?? ""}
            disabled={!v.courseId}
            onChange={(e) => set("lessonId", e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">— بدون —</option>
            {courseLessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Toggle checked={v.published} onChange={(x) => set("published", x)} label="منشور ويظهر للطلاب" />
      <ErrorBox error={error} />
      <button className="btn-ink w-full" disabled={pending}>
        {pending && <Spinner />} حفظ الامتحان
      </button>
    </form>
  );
}

export default function AdminExams() {
  const { data, isLoading, error } = useAdminExams();
  const m = useAdminMutations();
  const search = useSearch();
  const [, navigate] = useLocation();
  const [editing, setEditing] = useState<{ id?: number; value: ExamValue } | null>(null);

  useEffect(() => {
    if (new URLSearchParams(search).get("new")) setEditing({ value: blankExam });
  }, [search]);

  const mut = editing?.id ? m.updateExam : m.createExam;
  const save = (v: ExamValue) => {
    if (editing?.id) m.updateExam.mutate({ ...v, id: editing.id }, { onSuccess: () => setEditing(null) });
    else
      m.createExam.mutate(v, {
        onSuccess: (row) => {
          setEditing(null);
          navigate(`/admin/exams/${row.id}`);
        },
      });
  };

  return (
    <AdminFrame
      title="الامتحانات"
      actions={
        <button className="btn-ink btn-sm" onClick={() => setEditing({ value: blankExam })}>
          <Plus className="size-4" /> امتحان جديد
        </button>
      }
    >
      <ErrorBox error={error} />
      {isLoading ? (
        <PageLoader />
      ) : !data?.length ? (
        <Empty title="لسه مفيش امتحانات">اعمل امتحان، وبعدين ضيف له أسئلة جديدة أو اختار من بنك الأسئلة.</Empty>
      ) : (
        <div className="divide-y divide-line border-y border-line">
          {data.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center gap-4 py-4">
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex flex-wrap gap-1.5">
                  <Badge tone="ink">{stageShort(e.stage)}</Badge>
                  <Badge tone="crimson">{e.pdfKey && !e.questionCount ? "نموذج شامل · PDF" : branchName(e.branch)}</Badge>
                  {!e.published && <Badge>مسودة</Badge>}
                  {!e.pdfKey && e.questionCount === 0 && <Badge tone="crimson">بدون أسئلة</Badge>}
                </div>
                <Link href={`/admin/exams/${e.id}`} className="text-lg font-bold hover:text-crimson">
                  {e.title}
                </Link>
                {(!e.pdfKey || e.questionCount > 0) && <div className="mt-1 flex gap-4 text-[13px] text-mute">
                  <span>
                    <ListChecks className="inline size-3.5" /> {n(e.questionCount)} سؤال
                  </span>
                  <span>
                    <Clock className="inline size-3.5" /> {e.durationMinutes ? `${n(e.durationMinutes)} دقيقة` : "بدون مؤقت"}
                  </span>
                  <span>
                    <Users className="inline size-3.5" /> {n(e.attemptCount)} محاولة
                  </span>
                </div>}
              </div>
              <Link href={`/admin/exams/${e.id}`} className="btn-line btn-sm">
                الأسئلة
              </Link>
              <button
                className="btn-ghost btn-sm"
                aria-label="تعديل"
                onClick={() =>
                  setEditing({
                    id: e.id,
                    value: {
                      title: e.title,
                      description: e.description,
                      stage: e.stage,
                      branch: e.branch,
                      courseId: e.courseId,
                      lessonId: e.lessonId,
                      durationMinutes: e.durationMinutes,
                      published: e.published,
                    },
                  })
                }
              >
                <Pencil className="size-4" />
              </button>
              <button
                className="btn-ghost btn-sm hover:text-crimson"
                aria-label="حذف"
                onClick={() => confirmDelete(`امتحان «${e.title}»`) && m.deleteExam.mutate({ id: e.id })}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "تعديل الامتحان" : "امتحان جديد"} wide>
        {editing && <ExamForm initial={editing.value} onSubmit={save} pending={mut.isPending} error={mut.error} />}
      </Modal>
    </AdminFrame>
  );
}

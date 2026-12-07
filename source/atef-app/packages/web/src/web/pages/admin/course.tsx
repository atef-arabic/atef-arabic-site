import { useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowRight, Eye, FileText, Film, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminFrame, Badge, confirmDelete } from "../../components/admin-frame";
import { Empty, ErrorBox, Field, Modal, PageLoader, Spinner } from "../../components/common";
import { Uploader } from "../../components/uploader";
import { CourseForm } from "./courses";
import { useAdminCourse, useAdminMutations } from "../../queries/admin";
import { branchName, n, stageName } from "../../lib/format";

type LessonValue = {
  term: 1 | 2;
  title: string;
  description: string;
  videoUrl: string | null;
  pdfUrl: string | null;
  pdfName: string | null;
  sortOrder: number;
};

function LessonForm({
  initial,
  onSubmit,
  pending,
  error,
}: {
  initial: LessonValue;
  onSubmit: (v: LessonValue) => void;
  pending?: boolean;
  error?: unknown;
}) {
  const [v, setV] = useState(initial);
  const set = <K extends keyof LessonValue>(k: K, val: LessonValue[K]) => setV((s) => ({ ...s, [k]: val }));
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(v);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="sm:col-span-3">
          <Field label="عنوان الدرس">
            <input aria-label="عنوان الدرس" className="field" value={v.title} onChange={(e) => set("title", e.target.value)} required minLength={2} />
          </Field>
        </div>
        <Field label="الترتيب">
          <input aria-label="الترتيب"
            type="number"
            className="field"
            value={v.sortOrder}
            onChange={(e) => set("sortOrder", Number(e.target.value) || 0)}
          />
        </Field>
      </div>
      <Field label="الترم">
        <select aria-label="الترم" className="field" value={v.term} onChange={(e) => set("term", e.target.value === "2" ? 2 : 1)}>
          <option value="1">الترم الأول</option><option value="2">الترم الثاني</option>
        </select>
      </Field>
      <Field label="شرح أو ملاحظات الدرس">
        <textarea aria-label="شرح أو ملاحظات الدرس" className="field min-h-28" value={v.description} onChange={(e) => set("description", e.target.value)} />
      </Field>
      <Uploader folder="videos" label="فيديو الشرح" value={v.videoUrl} onChange={(url) => set("videoUrl", url)} />
      <Uploader
        folder="pdfs"
        label="الملزمة (PDF)"
        value={v.pdfUrl}
        onChange={(url, name) => setV((s) => ({ ...s, pdfUrl: url, pdfName: url ? (name ?? s.pdfName) : null }))}
      />
      {v.pdfUrl && (
        <Field label="اسم الملزمة اللي هيظهر للطالب">
          <input aria-label="اسم الملزمة اللي هيظهر للطالب" className="field" value={v.pdfName ?? ""} onChange={(e) => set("pdfName", e.target.value)} />
        </Field>
      )}
      <ErrorBox error={error} />
      <button className="btn-ink w-full" disabled={pending}>
        {pending && <Spinner />} حفظ الدرس
      </button>
    </form>
  );
}

export default function AdminCourse() {
  const { id } = useParams<{ id: string }>();
  const courseId = Number(id);
  const { data, isLoading, error } = useAdminCourse(courseId);
  const m = useAdminMutations();
  const [editing, setEditing] = useState<{ id?: number; value: LessonValue } | null>(null);
  const [editCourse, setEditCourse] = useState(false);

  const mut = editing?.id ? m.updateLesson : m.createLesson;
  const save = (v: LessonValue) => {
    const done = { onSuccess: () => setEditing(null) };
    if (editing?.id) m.updateLesson.mutate({ ...v, courseId, id: editing.id }, done);
    else m.createLesson.mutate({ ...v, courseId }, done);
  };

  const c = data?.course;
  const nextOrder = (data?.lessons.length ?? 0) + 1;

  return (
    <AdminFrame
      label="كورس"
      title={c?.title ?? "…"}
      actions={
        c && (
          <>
            <Link href="/admin/courses" className="btn-ghost btn-sm">
              <ArrowRight className="size-4" /> كل الكورسات
            </Link>
            <Link href={`/courses/${c.id}`} className="btn-ghost btn-sm">
              <Eye className="size-4" /> معاينة
            </Link>
            <button className="btn-line btn-sm" onClick={() => setEditCourse(true)}>
              <Pencil className="size-4" /> تعديل الكورس
            </button>
            <button
              className="btn-ink btn-sm"
              onClick={() =>
                setEditing({
                  value: { term: 1, title: "", description: "", videoUrl: null, pdfUrl: null, pdfName: null, sortOrder: nextOrder },
                })
              }
            >
              <Plus className="size-4" /> درس جديد
            </button>
          </>
        )
      }
    >
      <ErrorBox error={error} />
      {isLoading || !data || !c ? (
        <PageLoader />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap gap-2 text-[14px]">
            <Badge tone="ink">{stageName(c.stage)}</Badge>
            <Badge tone="crimson">{branchName(c.branch)}</Badge>
            {!c.published && <Badge>مسودة — مش ظاهر للطلاب</Badge>}
            <span className="text-mute">{n(data.lessons.length)} درس</span>
          </div>

          {data.lessons.length === 0 ? (
            <Empty title="الكورس فاضي">ضيف أول درس: فيديو شرح، ملزمة PDF، أو الاتنين.</Empty>
          ) : (
            <div className="divide-y divide-line border-y border-line">
              {data.lessons.map((l, i) => (
                <div key={l.id} className="flex items-center gap-4 py-4">
                  <span className="w-8 shrink-0 font-display text-2xl font-extrabold text-crimson">{n(i + 1)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{l.title}</div>
                    <div className="mt-1 flex gap-3 text-[13px] text-mute">
                      <span>{l.term === 2 ? "الترم الثاني" : "الترم الأول"}</span>
                      <span className={l.videoUrl ? "text-ink" : ""}>
                        <Film className="inline size-3.5" /> {l.videoUrl ? "فيديو" : "بدون فيديو"}
                      </span>
                      <span className={l.pdfUrl ? "text-ink" : ""}>
                        <FileText className="inline size-3.5" /> {l.pdfUrl ? (l.pdfName ?? "ملزمة") : "بدون ملزمة"}
                      </span>
                    </div>
                  </div>
                  <Link href={`/lessons/${l.id}`} className="btn-ghost btn-sm" aria-label="معاينة">
                    <Eye className="size-4" />
                  </Link>
                  <button
                    className="btn-ghost btn-sm"
                    aria-label="تعديل"
                    onClick={() =>
                      setEditing({
                        id: l.id,
                        value: {
                          title: l.title,
                          term: l.term,
                          description: l.description,
                          videoUrl: l.videoUrl,
                          pdfUrl: l.pdfUrl,
                          pdfName: l.pdfName,
                          sortOrder: l.sortOrder,
                        },
                      })
                    }
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    className="btn-ghost btn-sm hover:text-crimson"
                    aria-label="حذف"
                    onClick={() => confirmDelete(`درس «${l.title}»`) && m.deleteLesson.mutate({ id: l.id })}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "تعديل الدرس" : "درس جديد"} wide>
            {editing && <LessonForm initial={editing.value} onSubmit={save} pending={mut.isPending} error={mut.error} />}
          </Modal>
          <Modal open={editCourse} onClose={() => setEditCourse(false)} title="تعديل الكورس">
            {editCourse && (
              <CourseForm
                initial={{
                  title: c.title,
                  description: c.description,
                  stage: c.stage,
                  branch: c.branch,
                  coverUrl: c.coverUrl,
                  published: c.published,
                  sortOrder: c.sortOrder,
                  monthlyPrice: c.monthlyPrice,
                  annualPrice: c.annualPrice,
                }}
                pending={m.updateCourse.isPending}
                error={m.updateCourse.error}
                onSubmit={(v) => m.updateCourse.mutate({ ...v, id: c.id }, { onSuccess: () => setEditCourse(false) })}
              />
            )}
          </Modal>
        </>
      )}
    </AdminFrame>
  );
}

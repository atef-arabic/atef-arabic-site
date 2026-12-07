import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminFrame, Badge, Toggle, confirmDelete } from "../../components/admin-frame";
import { Empty, ErrorBox, Field, Modal, PageLoader, Spinner } from "../../components/common";
import { Uploader } from "../../components/uploader";
import { useAdminCourses, useAdminMutations } from "../../queries/admin";
import { BRANCHES, STAGES, branchName, n, stageShort } from "../../lib/format";

type CourseValue = {
  title: string;
  description: string;
  stage: string;
  branch: string;
  coverUrl: string | null;
  published: boolean;
  sortOrder: number;
  monthlyPrice: number | null;
  annualPrice: number | null;
};

const blank: CourseValue = {
  title: "",
  description: "",
  stage: "secondary",
  branch: "nahw",
  coverUrl: null,
  published: true,
  sortOrder: 0,
  monthlyPrice: null,
  annualPrice: null,
};

export function CourseForm({
  initial,
  onSubmit,
  pending,
  error,
}: {
  initial: CourseValue;
  onSubmit: (v: CourseValue) => void;
  pending?: boolean;
  error?: unknown;
}) {
  const [v, setV] = useState(initial);
  const set = <K extends keyof CourseValue>(k: K, val: CourseValue[K]) => setV((s) => ({ ...s, [k]: val }));
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(v);
      }}
    >
      <Field label="اسم الكورس">
        <input aria-label="اسم الكورس" className="field" value={v.title} onChange={(e) => set("title", e.target.value)} required minLength={2} />
      </Field>
      <Field label="وصف مختصر">
        <textarea aria-label="وصف مختصر" className="field min-h-20" value={v.description} onChange={(e) => set("description", e.target.value)} />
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
            {BRANCHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="الترتيب" hint="الأصغر يظهر الأول">
          <input aria-label="الترتيب"
            type="number"
            className="field"
            value={v.sortOrder}
            onChange={(e) => set("sortOrder", Number(e.target.value) || 0)}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {([["monthlyPrice", "السعر الشهري"], ["annualPrice", "السعر السنوي"]] as const).map(([key, label]) => <Field key={key} label={`${label} (جنيه مصري)`}>
          <input aria-label={`${label} (جنيه مصري)`} className="field" type="number" min={1} max={1_000_000} step={1} value={v[key] ?? ""} placeholder="السعر على واتساب" onChange={(e) => set(key, e.target.value === "" ? null : Number(e.target.value))} />
        </Field>)}
      </div>
      <p className="text-xs text-mute">سيب السعر فاضي لو هتتفق عليه مع الطالب على واتساب.</p>
      <Uploader folder="images" label="صورة الغلاف (اختياري)" value={v.coverUrl} onChange={(url) => set("coverUrl", url)} />
      <Toggle checked={v.published} onChange={(x) => set("published", x)} label="منشور ويظهر للطلاب" />
      <ErrorBox error={error} />
      <button className="btn-ink w-full" disabled={pending}>
        {pending && <Spinner />} حفظ الكورس
      </button>
    </form>
  );
}

export default function AdminCourses() {
  const { data, isLoading, error } = useAdminCourses();
  const m = useAdminMutations();
  const search = useSearch();
  const [editing, setEditing] = useState<{ id?: number; value: CourseValue } | null>(null);

  useEffect(() => {
    if (new URLSearchParams(search).get("new")) setEditing({ value: blank });
  }, [search]);

  const mut = editing?.id ? m.updateCourse : m.createCourse;
  const save = (v: CourseValue) => {
    const done = { onSuccess: () => setEditing(null) };
    if (editing?.id) m.updateCourse.mutate({ ...v, id: editing.id }, done);
    else m.createCourse.mutate(v, done);
  };

  return (
    <AdminFrame
      title="الكورسات والدروس"
      actions={
        <button className="btn-ink btn-sm" onClick={() => setEditing({ value: blank })}>
          <Plus className="size-4" /> كورس جديد
        </button>
      }
    >
      <ErrorBox error={error} />
      {isLoading ? (
        <PageLoader />
      ) : !data?.length ? (
        <Empty title="لسه مفيش كورسات">ابدأ بإضافة أول كورس، وبعدها ضيف جواه الدروس والفيديوهات والملازم.</Empty>
      ) : (
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {data.map((c) => (
            <div key={c.id} className="flex flex-col bg-white">
              <Link href={`/admin/courses/${c.id}`} className="block aspect-[16/8] overflow-hidden bg-ink">
                {c.coverUrl ? (
                  <img src={c.coverUrl} alt="" className="size-full object-cover" />
                ) : (
                  <div className="grid size-full place-items-center">
                    <BookOpen className="size-8 text-white/30" />
                  </div>
                )}
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex flex-wrap gap-1.5">
                  <Badge tone="ink">{stageShort(c.stage)}</Badge>
                  <Badge tone="crimson">{branchName(c.branch)}</Badge>
                  {!c.published && <Badge>مسودة</Badge>}
                </div>
                <Link href={`/admin/courses/${c.id}`} className="text-lg font-bold hover:text-crimson">
                  {c.title}
                </Link>
                <div className="mt-1 text-[13px] text-mute">{n(c.lessonCount)} درس</div>
                <div className="mt-auto flex gap-2 pt-4">
                  <Link href={`/admin/courses/${c.id}`} className="btn-line btn-sm flex-1">
                    الدروس
                  </Link>
                  <button
                    className="btn-ghost btn-sm"
                    aria-label="تعديل"
                    onClick={() =>
                      setEditing({
                        id: c.id,
                        value: {
                          title: c.title,
                          description: c.description,
                          stage: c.stage,
                          branch: c.branch,
                          coverUrl: c.coverUrl,
                          published: c.published,
                          sortOrder: c.sortOrder,
                          monthlyPrice: c.monthlyPrice,
                          annualPrice: c.annualPrice,
                        },
                      })
                    }
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    className="btn-ghost btn-sm hover:text-crimson"
                    aria-label="حذف"
                    onClick={() => confirmDelete(`كورس «${c.title}» وكل دروسه`) && m.deleteCourse.mutate({ id: c.id })}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "تعديل الكورس" : "كورس جديد"}>
        {editing && <CourseForm initial={editing.value} onSubmit={save} pending={mut.isPending} error={mut.error} />}
      </Modal>
    </AdminFrame>
  );
}

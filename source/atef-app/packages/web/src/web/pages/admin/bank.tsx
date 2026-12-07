import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { AdminFrame, confirmDelete } from "../../components/admin-frame";
import { Empty, ErrorBox, Modal, PageLoader } from "../../components/common";
import { QuestionForm, emptyQuestion, type QuestionValue } from "../../components/question-form";
import { QuestionCard } from "./exam";
import { useAdminMutations, useAdminQuestions } from "../../queries/admin";
import { BRANCHES, STAGES, TERMS, gradesOf, n } from "../../lib/format";

type Q = QuestionValue & { id: number };

export default function AdminBank() {
  const [f, setF] = useState({ stage: "", branch: "", grade: "", term: "", q: "" });
  const { data, isLoading, error } = useAdminQuestions({ stage: f.stage, branch: f.branch, q: f.q, term: f.term ? Number(f.term) : undefined, grade: f.grade ? Number(f.grade) : undefined });
  const m = useAdminMutations();
  const [editing, setEditing] = useState<{ id?: number; value: QuestionValue } | null>(null);
  const mut = editing?.id ? m.updateQuestion : m.createQuestion;
  const save = (v: QuestionValue) => {
    const done = { onSuccess: () => setEditing(null) };
    if (editing?.id) m.updateQuestion.mutate({ ...v, id: editing.id }, done);
    else m.createQuestion.mutate(v, done);
  };

  return (
    <AdminFrame
      title="بنك الأسئلة"
      actions={
        <button
          className="btn-ink btn-sm"
          onClick={() => setEditing({ value: emptyQuestion({ stage: f.stage || "secondary", branch: f.branch || "nahw", term: f.term ? Number(f.term) : null, grade: f.grade ? Number(f.grade) : null }) })}
        >
          <Plus className="size-4" /> سؤال جديد
        </button>
      }
    >
      <div className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <select className="field" value={f.stage} onChange={(e) => setF({ ...f, stage: e.target.value, grade: "" })}>
          <option value="">كل المراحل</option>
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select className="field" value={f.grade} disabled={!f.stage} onChange={(e) => setF({ ...f, grade: e.target.value })}>
          <option value="">كل الصفوف</option>
          {gradesOf(f.stage).map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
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
        <select aria-label="الترم" className="field" value={f.term} onChange={(e) => setF({ ...f, term: e.target.value })}>
          <option value="">كل الترمات</option>
          {TERMS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <input aria-label="ابحث في نص السؤال…"
          className="field"
          placeholder="ابحث في نص السؤال…"
          value={f.q}
          onChange={(e) => setF({ ...f, q: e.target.value })}
        />
      </div>
      <ErrorBox error={error} />
      {isLoading ? (
        <PageLoader />
      ) : !data?.length ? (
        <Empty title="مفيش أسئلة هنا">الأسئلة اللي هتضيفها هنا الطلاب يقدروا يتدربوا عليها، وتقدر تستخدمها في أي امتحان.</Empty>
      ) : (
        <>
          <div className="label mb-2">{n(data.length)} سؤال</div>
          <div className="divide-y divide-line border-y border-line">
            {data.map((q) => (
              <QuestionCard
                key={q.id}
                q={q as Q}
                actions={
                  <>
                    <button className="btn-ghost btn-sm" aria-label="تعديل" onClick={() => setEditing({ id: q.id, value: q as Q })}>
                      <Pencil className="size-4" />
                    </button>
                    <button
                      className="btn-ghost btn-sm hover:text-crimson"
                      aria-label="حذف"
                      onClick={() => confirmDelete("السؤال ده (هيتشال من أي امتحان فيه)") && m.deleteQuestion.mutate({ id: q.id })}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </>
                }
              />
            ))}
          </div>
        </>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "تعديل السؤال" : "سؤال جديد"} wide>
        {editing && <QuestionForm initial={editing.value} onSubmit={save} pending={mut.isPending} error={mut.error} />}
      </Modal>
    </AdminFrame>
  );
}

import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Search } from "lucide-react";
import { AdminFrame } from "../../components/admin-frame";
import { Avatar } from "../../components/layout";
import { Empty, ErrorBox, PageLoader } from "../../components/common";
import { useAdminStudents } from "../../queries/admin";
import { date, heat, n, stageShort } from "../../lib/format";
import { cn } from "../../lib/utils";

export default function AdminStudents() {
  const [q, setQ] = useState("");
  const { data, isLoading, error } = useAdminStudents(q || undefined);

  return (
    <AdminFrame title="الطلاب">
      <div className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-mute" />
        <input aria-label="ابحث باسم الطالب…" className="field pr-9" placeholder="ابحث باسم الطالب…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <ErrorBox error={error} />
      {isLoading ? (
        <PageLoader />
      ) : !data?.length ? (
        <Empty title="مفيش طلاب لسه">أول ما الطلاب يسجلوا في المنصة هيظهروا هنا مع درجاتهم.</Empty>
      ) : (
        <div className="overflow-x-auto border-y border-line">
          <table className="w-full min-w-[640px] text-right text-[14px]">
            <thead>
              <tr className="border-b border-line text-[12px] text-mute">
                <th className="py-3 font-semibold">الطالب</th>
                <th className="py-3 font-semibold">المرحلة</th>
                <th className="py-3 font-semibold">امتحانات</th>
                <th className="py-3 font-semibold">دروس مكتملة</th>
                <th className="py-3 font-semibold">المتوسط</th>
                <th className="py-3 font-semibold">انضم</th>
                <th aria-label="تفاصيل" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((s) => (
                <tr key={s.id} className="transition-colors hover:bg-bone">
                  <td className="py-3">
                    <Link href={`/admin/students/${s.id}`} className="flex items-center gap-3">
                      <Avatar name={s.name} image={s.image} />
                      <span>
                        <span className="block font-semibold">{s.name}</span>
                        <span className="block text-[12px] text-mute" dir="ltr">
                          {s.email}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td>{s.stage ? stageShort(s.stage) : "—"}</td>
                  <td>{n(s.examsTaken)}</td>
                  <td>{n(s.lessonsCompleted)}</td>
                  <td>
                    {s.examsTaken ? (
                      <span className={cn("inline-block px-2 py-0.5 font-bold", heat(s.average))}>{n(s.average)}٪</span>
                    ) : (
                      <span className="text-mute">—</span>
                    )}
                  </td>
                  <td className="text-mute">{date(s.createdAt)}</td>
                  <td>
                    <Link href={`/admin/students/${s.id}`} aria-label="التفاصيل">
                      <ArrowLeft className="size-4 text-mute" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminFrame>
  );
}

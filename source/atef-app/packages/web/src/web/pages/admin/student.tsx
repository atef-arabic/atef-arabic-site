import { Link, useLocation, useParams } from "wouter";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { AdminFrame } from "../../components/admin-frame";
import { Avatar } from "../../components/layout";
import { ErrorBox, PageLoader } from "../../components/common";
import { ReportView } from "../../components/report";
import { useAdminMutations, useAdminStudent } from "../../queries/admin";
import { date, stageName } from "../../lib/format";

export default function AdminStudent() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error } = useAdminStudent(id);
  const m = useAdminMutations();
  const [, navigate] = useLocation();
  const u = data?.user;

  return (
    <AdminFrame
      label="تقرير طالب"
      title={u?.name ?? "…"}
      actions={
        <>
          <Link href="/admin/students" className="btn-ghost btn-sm">
            <ArrowRight className="size-4" /> كل الطلاب
          </Link>
          {u && (
            <button
              className="btn-line btn-sm"
              disabled={m.setRole.isPending}
              onClick={() =>
                window.confirm(`تخلي ${u.name} مشرف؟ هيقدر يرفع ويعدّل كل المحتوى.`) &&
                m.setRole.mutate({ id: u.id, role: "admin" }, { onSuccess: () => navigate("/admin/students") })
              }
            >
              <ShieldCheck className="size-4" /> اجعله مشرف
            </button>
          )}
        </>
      }
    >
      <ErrorBox error={error} />
      {isLoading || !data || !u ? (
        <PageLoader />
      ) : (
        <>
          <div className="mb-10 flex items-center gap-4">
            <Avatar name={u.name} image={u.image} size={56} />
            <div className="text-[14px]">
              <div dir="ltr" className="text-right">
                {u.email}
              </div>
              <div className="text-mute">
                {u.stage ? stageName(u.stage) : "لم يحدد المرحلة"} · انضم {date(u.createdAt)}
              </div>
            </div>
          </div>
          <ReportView report={data} />
        </>
      )}
    </AdminFrame>
  );
}

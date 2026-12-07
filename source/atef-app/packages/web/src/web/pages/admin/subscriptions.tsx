import { useState } from "react";
import { Link, useParams } from "wouter";
import { AdminFrame, Badge } from "../../components/admin-frame";
import { Empty, ErrorBox, PageLoader, Spinner } from "../../components/common";
import { paymentMethods, planLabels, priceLabel, requestLabels } from "../../components/subscription";
import { useSubscriptionActions, useSubscriptionInbox } from "../../queries/subscriptions";
import { date } from "../../lib/format";

const filters = ["pending", "approved", "rejected"] as const;

function Inbox({ requestId }: { requestId?: string }) {
  const [status, setStatus] = useState<(typeof filters)[number]>("pending");
  const { data, error, isPending } = useSubscriptionInbox(requestId ? { id: requestId } : { status });
  const { review, retryEmail } = useSubscriptionActions();
  return <div className="space-y-5">
    <p className="text-sm text-mute">راجع التحويل في حسابك قبل الموافقة. الموافقة بتفتح الكورس ده بس لصاحب الطلب.</p>
    {data && !data.emailReady && <p className="border-r-2 border-crimson bg-bone p-3 text-sm">طلبات الاشتراك بتظهر هنا. تنبيهات الإيميل لسه مش مفعّلة.</p>}
    {requestId ? <Link className="link-u text-sm" href="/admin/subscriptions">كل طلبات الاشتراك</Link> : <div className="flex flex-wrap gap-2" aria-label="حالة الطلب">
      {filters.map((key) => <button key={key} aria-pressed={key === status} className={key === status ? "btn-ink btn-sm" : "btn-line btn-sm"} onClick={() => { setStatus(key); review.reset(); retryEmail.reset(); }}>{requestLabels[key]}</button>)}
    </div>}
    <ErrorBox error={error ?? review.error ?? retryEmail.error} />
    {isPending ? <PageLoader /> : data && (data.items.length ? <ul className="divide-y divide-line border-y border-line">
      {data.items.map((item) => <li className="flex flex-wrap items-center justify-between gap-4 py-4" key={item.id}>
        <div className="min-w-0 space-y-1 break-words">
          <Link className="link-u font-bold" href={`/courses/${item.courseId}`}>{item.title}</Link>
          <p className="text-sm">{item.name} · <bdi>{item.email}</bdi></p>
          {item.plan ? <>
            <p className="text-sm">{planLabels[item.plan]} · {priceLabel(item.quotedPrice)}</p>
            <p className="break-all text-xs text-mute">رقم الطلب: <bdi>{item.id}</bdi></p>
          </> : <p className="text-sm text-mute">طلب قديم بدون مدة · {paymentMethods[item.method]} · مرجع التحويل: <bdi>{item.reference}</bdi></p>}
          {item.expiresAt && <p className="text-sm text-mute">{item.expiresAt.getTime() <= Date.now() ? "انتهى في" : "ساري لحد"} {date(item.expiresAt)}</p>}
          <p className="text-xs text-mute">{date(item.createdAt)}{data.emailReady && !item.emailSent && " · تنبيه الإيميل لم يُرسل"}</p>
        </div>
        {item.status === "pending" ? <div className="flex flex-wrap gap-2">
          <button className="btn-ink btn-sm" disabled={review.isPending} onClick={() => {
            if (window.confirm(`أكدت استلام التحويل وعايز تفتح الكورس للطالب ${item.plan === "monthly" ? "لمدة شهر" : item.plan === "annual" ? "لمدة سنة" : "بدون مدة (طلب قديم)"}؟`)) review.mutate({ id: item.id, decision: "approved" });
          }}>{review.isPending && review.variables?.id === item.id && <Spinner />} موافقة وفتح الكورس</button>
          {data.emailReady && !item.emailSent && <button className="btn-line btn-sm" disabled={retryEmail.isPending} onClick={() => retryEmail.mutate({ id: item.id })}>إعادة إرسال الإيميل</button>}
          <button className="btn-line btn-sm" disabled={review.isPending} onClick={() => {
            if (window.confirm("ترفض طلب الاشتراك ده؟")) review.mutate({ id: item.id, decision: "rejected" });
          }}>رفض الطلب</button>
        </div> : <Badge tone={item.status === "approved" ? "ink" : "crimson"}>{requestLabels[item.expiresAt && item.expiresAt.getTime() <= Date.now() ? "expired" : item.status]}</Badge>}
      </li>)}
    </ul> : <Empty title={requestId ? "الطلب مش موجود" : "مفيش طلبات بالحالة دي"} />)}
  </div>;
}

export default function AdminSubscriptions() {
  const { requestId } = useParams<{ requestId?: string }>();
  return <AdminFrame title={requestId ? "مراجعة طلب الاشتراك" : "طلبات الاشتراك"}><Inbox key={requestId ?? "queue"} requestId={requestId} /></AdminFrame>;
}

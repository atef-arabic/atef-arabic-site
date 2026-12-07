import { Link } from "wouter";
import { BookOpen, CreditCard, PlayCircle, Users } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { ErrorBox } from "./common";
import { whatsappLink, whatsappNumber } from "../lib/whatsapp";
import { useHomePreview } from "../queries/home";

export function HomePreview() {
  const { data, error, isPending } = useHomePreview();
  return <section id="preview" className="wrap scroll-mt-5 py-8">
    <div className="grid items-center gap-6 border border-line bg-bone p-5 md:grid-cols-2 md:p-8">
      <div>
        <div className="label mb-2">جرّب قبل الاشتراك</div>
        <h2 className="text-2xl font-extrabold sm:text-3xl">فيديو شرح مجاني</h2>
        <p className="mt-2 text-sm text-mute">اتفرّج على طريقة شرح الأستاذ عاطف قبل ما تختار الكورس، من غير تسجيل أو اشتراك.</p>
      </div>
      {data?.url ? (
        // oxlint-disable-next-line jsx-a11y/media-has-caption -- The preview is supplied by the teacher, who can upload a video with embedded captions.
        <video className="aspect-video w-full bg-ink" aria-label="فيديو شرح مجاني للأستاذ عاطف" src={data.url} controls preload="none" playsInline />
      )
        : <div className="flex min-h-28 items-center justify-center gap-3 border border-line bg-white px-4 text-sm text-mute"><PlayCircle className="size-6 shrink-0 text-crimson" /> {isPending ? "جاري تحميل بيانات الفيديو…" : error ? "مش قادرين نعرض الفيديو دلوقتي." : "فيديو التجربة هيتضاف قريب."}</div>}
      {error && <ErrorBox error={error} />}
    </div>
  </section>;
}

export function HomeSubscriptions() {
  return <section id="subscriptions" className="wrap scroll-mt-5 py-8">
    <div className="label mb-2">شهري أو سنوي</div>
    <h2 className="mb-2 text-2xl font-extrabold sm:text-3xl">تفاصيل الاشتراك والدفع</h2>
    <p className="mb-5 max-w-3xl text-sm text-mute">اختار الكورس والمدة وقدّم طلب. السعر بيظهر في صفحة الكورس أو تتفق عليه على واتساب. مدة الاشتراك بتبدأ بعد تأكيد التحويل، والتجديد يدوي.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      <article className="border border-line p-4 sm:p-5">
        <BookOpen className="size-5 text-crimson" />
        <h3 className="mt-2 font-extrabold">أنا طالب</h3>
        <p className="mb-3 mt-1 text-sm text-mute">اختار كورسك، أو فعّل كودك لو إنت من طلاب الأستاذ عاطف.</p>
        <div className="flex flex-wrap gap-2"><Link href="/courses" className="btn-ink btn-sm">اختار الكورس</Link><Link href="/access" className="btn-line btn-sm">تفعيل كود الطلاب</Link></div>
      </article>
      <article className="border border-line p-4 sm:p-5">
        <Users className="size-5 text-crimson" />
        <h3 className="mt-2 font-extrabold">أنا ولي أمر</h3>
        <p className="mb-3 mt-1 text-sm text-mute">لو محتاج تعرف الكورس المناسب لابنك أو بنتك أو تستفسر عن السعر، تواصل مع الأستاذ عاطف.</p>
        <a href={whatsappLink("السلام عليكم يا أستاذ عاطف، أنا ولي أمر وعايز أعرف تفاصيل الاشتراك.")} target="_blank" rel="noopener noreferrer" className="btn-line btn-sm"><FaWhatsapp className="size-4" /> استفسار ولي الأمر</a>
      </article>
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border border-line bg-bone p-4 text-sm">
      <CreditCard className="size-5 text-crimson" /><strong>طرق الدفع: إنستا باي · فودافون كاش</strong>
      <span>على رقم <bdi dir="ltr" className="font-bold">{whatsappNumber}</bdi></span>
      <span className="text-mute">أكد المبلغ مع الأستاذ على واتساب قبل التحويل.</span>
    </div>
  </section>;
}

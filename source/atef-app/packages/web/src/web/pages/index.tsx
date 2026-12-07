import { useSeo } from "../hooks/use-seo";
import { Link } from "wouter";
import { motion } from "motion/react";
import { ArrowLeft, FileText, PlayCircle, Sparkles } from "lucide-react";
import { Header, Shell, Wordmark } from "../components/layout";
import { NetworkCanvas } from "../components/network-canvas";
import { Reveal } from "../components/common";
import { useLatestLessons, useOverview } from "../queries/catalog";
import { useMe } from "../queries/me";
import { HomePreview, HomeSubscriptions } from "../components/home-sections";
import { STAGES, branchName, n, stageShort } from "../lib/format";

function Hero() {
  const { session } = useMe();
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <NetworkCanvas density={80} className="absolute inset-0 h-full w-full" />
      <div className="relative">
        <Header dark />
        <div className="wrap grid items-end gap-10 pb-16 pt-10 md:grid-cols-12 md:pb-24 md:pt-16">
          <div className="@container md:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-6 flex items-center gap-2 text-[13px] text-white/60"
            >
              <span className="inline-block size-2 bg-crimson" /> منصة تعليم اللغة العربية — لكل المراحل
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="text-[clamp(2.875rem,13vw,5.25rem)] leading-[1.15] md:text-[min(17.75cqw,7.375rem)]"
            >
              <Wordmark light />
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="mt-6 max-w-lg text-[16px] text-white/65"
            >
              فيديوهات شرح، ملازم PDF، امتحانات بتتصحح فورًا، بنك أسئلة، ومساعد ذكي يرد على أسئلتك في النحو والبلاغة.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link href="/courses" className="btn-crimson">
                ابدأ المذاكرة <ArrowLeft className="size-4" />
              </Link>
              {!session && (
                <Link href="/sign-in" className="btn-line-light">
                  اعمل حساب مجاني
                </Link>
              )}
              {session && (
                <Link href="/ask" className="btn-line-light">
                  <Sparkles className="size-4" /> اسأل عاطف
                </Link>
              )}
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="relative md:col-span-5"
          >
            <div className="relative mx-auto aspect-[4/5] max-w-[380px] border border-white/15">
              <img src="/images/atef-hero.webp" width={456} height={570} fetchPriority="high" decoding="async" alt="الأستاذ عاطف" className="h-full w-full object-cover grayscale" />
              <div className="absolute -bottom-px -left-px grid grid-cols-4 gap-[3px] bg-ink p-[6px]">
                {[1, 3, 2, 4, 2, 4, 3, 1].map((v, i) => (
                  <span key={i} className={`block size-4 ${["", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"][v]}`} />
                ))}
              </div>
              <div className="absolute -right-3 top-6 bg-crimson px-3 py-1 text-[13px] font-semibold">أ. عاطف</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const { data } = useOverview();
  const items = [
    { k: "courses", label: "كورس" },
    { k: "lessons", label: "درس مشروح" },
    { k: "exams", label: "امتحان" },
    { k: "questions", label: "سؤال في البنك" },
  ] as const;
  return (
    <section aria-label="إحصائيات المنصة" className="border-b border-line">
      <div className="wrap py-4 sm:py-5">
        <dl className="grid max-w-[480px] grid-cols-4 gap-1.5 sm:gap-3">
          {items.map((it) => (
            <div key={it.k} className="flex aspect-square min-w-0 flex-col items-center justify-center gap-1 border border-line bg-bone px-0.5 text-center sm:gap-2 sm:px-2">
              <dt className="order-2 text-[10px] leading-tight text-mute min-[375px]:text-[11px] sm:text-xs">{it.label}</dt>
              <dd className="order-1 font-display text-[clamp(1rem,5.5vw,2rem)] font-extrabold leading-none tabular-nums">{data ? n(data[it.k]) : "—"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Stages() {
  const { data } = useOverview();
  return <section className="wrap py-8 sm:py-12">
    <div className="label mb-2">المراحل الدراسية</div>
    <h2 className="mb-4 text-2xl font-extrabold sm:text-3xl">اختار مرحلتك</h2>
    <nav aria-label="المراحل الدراسية" className="grid max-w-[620px] grid-cols-3 gap-2 sm:gap-3">
      {STAGES.map((stage) => <Link key={stage.id} href={`/courses?stage=${stage.id}`} className="group flex aspect-square min-w-0 flex-col items-center justify-center gap-2 border border-line bg-bone px-1 text-center transition-colors hover:border-ink hover:bg-ink hover:text-white sm:gap-3">
        <span className="size-2 bg-crimson" aria-hidden />
        <span className="font-display text-[14px] font-extrabold min-[375px]:text-base sm:text-xl">{stage.short}</span>
        <span className="text-[11px] text-mute group-hover:text-white/70 sm:text-xs">{data ? `${n(data.perStage[stage.id] ?? 0)} كورس` : "عرض الكورسات"}</span>
      </Link>)}
    </nav>
  </section>;
}

function Latest() {
  const { data } = useLatestLessons();
  if (!data?.length) return null;
  return (
    <section className="bg-bone py-20">
      <div className="wrap">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <div className="label mb-2">أحدث الدروس</div>
            <h2 className="text-[32px] font-extrabold md:text-[40px]">نزل جديد على المنصة</h2>
          </div>
          <Link href="/courses" className="link-u hidden text-[15px] font-semibold md:inline">
            كل الكورسات ←
          </Link>
        </div>
        <div className="grid gap-px bg-line md:grid-cols-3">
          {data.map((l, i) => (
            <Reveal key={l.id} delay={i * 0.05} className="bg-white">
              <Link href={`/lessons/${l.id}`} className="group block h-full p-6">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-mute">
                  <span className="bg-ink px-2 py-0.5 text-white">{stageShort(l.stage)}</span>
                  <span>{branchName(l.branch)}</span>
                </div>
                <h3 className="mt-5 text-[20px] font-bold group-hover:text-crimson">{l.title}</h3>
                <div className="mt-1 text-[13.5px] text-mute">{l.courseTitle}</div>
                <div className="mt-6 flex gap-4 text-[13px] text-mute">
                  {l.hasVideo && (
                    <span className="flex items-center gap-1">
                      <PlayCircle className="size-4" /> فيديو
                    </span>
                  )}
                  {l.hasPdf && (
                    <span className="flex items-center gap-1">
                      <FileText className="size-4" /> ملزمة
                    </span>
                  )}
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function How() {
  const steps = [
    { t: "اتفرج على الشرح", d: "فيديوهات مرفوعة على المنصة نفسها، شغالة على الموبايل والكمبيوتر." },
    { t: "حمّل الملزمة", d: "كل درس معاه ملزمة PDF تذاكر منها وتراجع قبل الامتحان." },
    { t: "امتحن نفسك", d: "امتحانات بوقت محدد، بتتصحح لوحدها وتشوف نتيجتك والإجابات الصح فورًا." },
    { t: "تابع مستواك", d: "لوحة فيها درجاتك وتقدمك في كل فرع، وتعرف نقط ضعفك فين." },
  ];
  return (
    <section className="wrap py-20">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="label mb-2">إزاي بتذاكر هنا</div>
          <h2 className="text-[32px] font-extrabold md:text-[40px]">أربع خطوات، ومذاكرة مرتبة.</h2>
          <div className="mt-8 grid w-fit grid-cols-6 gap-1">
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className={`block size-4 ${["bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"][(i * 7) % 4]}`} />
            ))}
          </div>
        </div>
        <ol className="md:col-span-7 md:col-start-6">
          {steps.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.06}>
              <li className="grid grid-cols-[64px_1fr] gap-4 border-t border-ink py-6">
                <span className="font-display text-[34px] font-extrabold leading-none text-crimson">{n(i + 1)}</span>
                <div>
                  <h3 className="text-[20px] font-bold">{s.t}</h3>
                  <p className="mt-1 text-[15px] text-mute">{s.d}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Cta() {
  const { session } = useMe();
  return (
    <section className="wrap">
      <div className="grid items-center gap-8 border border-ink p-8 md:grid-cols-12 md:p-12">
        <div className="md:col-span-8">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-crimson">
            <Sparkles className="size-4" /> مساعد عاطف الذكي
          </div>
          <h2 className="mt-3 text-[28px] font-extrabold md:text-[36px]">عندك سؤال في إعراب أو صورة بلاغية؟ جرّب الشروحات الجاهزة أو اسأل عن قاعدة.</h2>
        </div>
        <div className="md:col-span-4 md:text-left">
          <Link href={session ? "/ask" : "/sign-in?next=/ask"} className="btn-ink">
            اسأل عاطف <ArrowLeft className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Index() {
  useSeo();
  return (
    <Shell dark>
      <Hero />
      <Stats />
      <Stages />
      <HomePreview />
      <HomeSubscriptions />
      <Latest />
      <How />
      <Cta />
    </Shell>
  );
}

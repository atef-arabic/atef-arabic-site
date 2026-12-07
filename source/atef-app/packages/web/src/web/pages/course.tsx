import { CourseSubscription } from "../components/subscription";
import { LockKeyhole } from "lucide-react";
import { Link, useParams, useSearch } from "wouter";
import { ArrowLeft, Check, ClipboardList, FileText, PlayCircle } from "lucide-react";
import { Shell } from "../components/layout";
import { Empty, ErrorBox, HeatBar, PageLoader, Reveal } from "../components/common";
import { useCourse } from "../queries/catalog";
import { useMe } from "../queries/me";
import { branchName, date, n, pct, stageName } from "../lib/format";
import { cn } from "../lib/utils";
import { useSeo } from "../hooks/use-seo";

export default function Course() {
  const { id } = useParams<{ id: string }>();
  const term = new URLSearchParams(useSearch()).get("term") === "2" ? 2 : 1;
  const { data, isLoading, error } = useCourse(Number(id));
  useSeo(data?.course ? `${data.course.title} — ${branchName(data.course.branch)} ${stageName(data.course.stage)}` : "الكورس", data?.course?.description);
  const { session } = useMe();

  if (isLoading) return <Shell><PageLoader /></Shell>;
  if (error || !data)
    return (
      <Shell>
        <div className="wrap py-16"><ErrorBox error={error ?? "الكورس مش موجود"} /></div>
      </Shell>
    );

  const { course, lessons, exams, completedLessonIds, access } = data;
  const byTerm = course.stage === "prep" || lessons.some((l) => l.term === 2);
  const termLessons = byTerm ? lessons.filter((l) => l.term === term) : lessons;
  const termExams = byTerm ? exams.filter((e) => (e.term ?? 1) === term) : exams;
  const done = new Set(completedLessonIds);
  const progress = pct(done.size, lessons.length);

  return (
    <Shell>
      <section className="border-b border-line">
        <div className="wrap grid gap-10 py-12 md:grid-cols-12 md:py-16">
          <Reveal className="md:col-span-7">
            <div className="label mb-3 flex items-center gap-2">
              <Link href="/courses" className="link-u">الكورسات</Link> / <span>{stageName(course.stage)}</span> /{" "}
              <span>{branchName(course.branch)}</span>
            </div>
            <h1 className="text-[34px] font-extrabold md:text-[50px]">{course.title}</h1>
            <p className="mt-4 max-w-2xl whitespace-pre-line text-[16px] text-mute">{course.description}</p>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-4 md:col-start-9">
            <div className="border border-ink p-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-display text-[34px] font-extrabold leading-none">{n(lessons.length)}</div>
                  <div className="text-[13px] text-mute">درس</div>
                </div>
                <div>
                  <div className="font-display text-[34px] font-extrabold leading-none">{n(exams.length)}</div>
                  <div className="text-[13px] text-mute">امتحان</div>
                </div>
              </div>
              {access.allowed && session && lessons.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-[13px]">
                    <span>تقدمك في الكورس</span>
                    <span className="font-bold text-crimson">{n(progress)}٪</span>
                  </div>
                  <HeatBar value={progress} />
                </div>
              )}
              {access.allowed && termLessons[0] && (
                <Link href={`/lessons/${(termLessons.find((l) => !done.has(l.id)) ?? termLessons[0]).id}`} className="btn-ink mt-5 w-full">
                  {termLessons.some((l) => done.has(l.id)) ? "كمّل من مكانك" : "ابدأ أول درس"} <ArrowLeft className="size-4" />
                </Link>
              )}
              {access.expiresAt && <p className="mt-3 text-sm text-mute">اشتراكك ساري لحد {date(access.expiresAt)}</p>}
              {!access.allowed && <CourseSubscription key={course.id} id={course.id} title={course.title} monthlyPrice={course.monthlyPrice} annualPrice={course.annualPrice} status={access.status} pending={access.pending} />}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="wrap grid gap-8 py-10 md:grid-cols-12">
        {byTerm && <nav aria-label="الترم الدراسي" className="grid grid-cols-2 gap-2 md:col-span-12 sm:max-w-sm">
          {([1, 2] as const).map((t) => <Link key={t} href={`/courses/${course.id}?term=${t}`} aria-current={term === t ? "page" : undefined} className={term === t ? "btn-ink" : "btn-line"}>{t === 1 ? "الترم الأول" : "الترم الثاني"}</Link>)}
        </nav>}
        <div className="md:col-span-8">
          <h2 className="mb-5 text-[24px] font-extrabold">الدروس</h2>
          {!termLessons.length ? (
            <Empty title={byTerm ? "لسه مفيش دروس في الترم ده" : "لسه مفيش دروس في الكورس ده"} />
          ) : (
            <ol className="border-t border-ink">
              {termLessons.map((l, i) => (
                <li key={l.id}>
                  <Link
                    href={`/lessons/${l.id}`}
                    className="group grid grid-cols-[48px_1fr_auto] items-center gap-4 border-b border-line py-4 hover:bg-bone"
                  >
                    <span
                      className={cn(
                        "flex size-10 items-center justify-center font-display text-[15px] font-bold",
                        done.has(l.id) ? "bg-crimson text-white" : "border border-ink",
                      )}
                    >
                      {done.has(l.id) ? <Check className="size-4" /> : n(i + 1)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[17px] font-bold group-hover:text-crimson">{l.title}</div>
                      {l.description && <div className="truncate text-[13.5px] text-mute">{l.description}</div>}
                    </div>
                    <div className="flex gap-2 pl-2 text-mute">
                      {!access.allowed && <LockKeyhole className="size-4" />}
                      {access.allowed && l.hasVideo && <PlayCircle className="size-4" />}
                      {access.allowed && l.hasPdf && <FileText className="size-4" />}
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
        <aside className="md:col-span-4">
          <h2 className="mb-5 text-[24px] font-extrabold">امتحانات الكورس</h2>
          {!termExams.length ? (
            <p className="text-[14px] text-mute">مفيش امتحانات هنا لسه.</p>
          ) : (
            <div className="space-y-px bg-line">
              {termExams.map((e) => (
                <Link key={e.id} href={`/exams/${e.id}`} className="group flex items-center gap-3 bg-white p-4 hover:bg-ink hover:text-white">
                  <ClipboardList className="size-5 text-crimson" />
                  <div className="flex-1">
                    <div className="font-bold">{e.title}</div>
                    <div className="text-[12.5px] text-mute group-hover:text-white/60">{e.isPdf ? "نموذج PDF" : e.durationMinutes > 0 ? `${n(e.durationMinutes)} دقيقة` : "امتحان تفاعلي · بدون مؤقت"}</div>
                  </div>
                  <ArrowLeft className="size-4" />
                </Link>
              ))}
            </div>
          )}
        </aside>
      </section>
    </Shell>
  );
}

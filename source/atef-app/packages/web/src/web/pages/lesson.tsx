import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowRight, Check, ClipboardList, Download, FileText, Sparkles } from "lucide-react";
import { Shell } from "../components/layout";
import { ErrorBox, PageLoader } from "../components/common";
import { useLesson } from "../queries/catalog";
import { useMe, useToggleLesson } from "../queries/me";
import { branchName, n, stageShort } from "../lib/format";
import { cn } from "../lib/utils";
import { useSeo } from "../hooks/use-seo";

export default function Lesson() {
  const { id } = useParams<{ id: string }>();
  const lessonId = Number(id);
  const { data, isLoading, error } = useLesson(lessonId);
  useSeo(data ? `${data.locked ? data.title : data.lesson.title} — ${data.course.title}` : "الدرس", data && !data.locked ? data.lesson.description || `شرح ${data.lesson.title} — ${branchName(data.course.branch)}` : undefined);
  const { session } = useMe();
  const toggle = useToggleLesson(lessonId);

  if (isLoading) return <Shell><PageLoader /></Shell>;
  if (error || !data)
    return (
      <Shell>
        <div className="wrap py-16"><ErrorBox error={error ?? "الدرس مش موجود"} /></div>
      </Shell>
    );

  if (data.locked) return <Shell><div className="wrap py-16">
    <h1 className="text-3xl font-extrabold">{data.title}</h1>
    <p className="my-4 text-mute">الدرس ده متاح للمشتركين في الكورس أو لطلاب الأستاذ عاطف اللي فعّلوا الكود.</p>
    <Link href={`/courses/${data.course.id}${data.term === 2 ? "?term=2" : ""}`} className="btn-ink">افتح صفحة الكورس</Link>
  </div></Shell>;

  const { lesson, course, siblings, exams, completed } = data;
  const idx = siblings.findIndex((s) => s.id === lesson.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];

  return (
    <Shell>
      <div className="border-b border-line">
        <div className="wrap flex flex-wrap items-center gap-2 py-4 text-[13px] text-mute">
          <Link href="/courses" className="link-u">الكورسات</Link> /
          <Link href={`/courses/${course.id}${lesson.term === 2 ? "?term=2" : ""}`} className="link-u">{course.title}</Link> /
          <span className="text-ink">الدرس {n(idx + 1)}</span>
        </div>
      </div>
      <div className="wrap grid gap-10 py-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {lesson.videoUrl ? (
            <div className="bg-ink">
              <video aria-label="فيديو الشرح" key={lesson.videoUrl} src={lesson.videoUrl} controls controlsList="nodownload" playsInline className="aspect-video w-full bg-ink"><track kind="captions" /></video>
            </div>
          ) : (
            <div className="flex aspect-video items-center justify-center bg-ink text-white/60">
              <span className="text-[15px]">الدرس ده مفيهوش فيديو — ذاكر من الملزمة.</span>
            </div>
          )}
          <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[12px] font-semibold text-mute">
                <span className="bg-ink px-2 py-0.5 text-white">{stageShort(course.stage)}</span>
                {branchName(course.branch)}
              </div>
              <h1 className="mt-2 text-[28px] font-extrabold md:text-[36px]">{lesson.title}</h1>
            </div>
            {session ? (
              <button
                onClick={() => toggle.mutate({ lessonId, done: !completed })}
                className={cn(completed ? "btn-crimson" : "btn-line")}
              >
                <Check className="size-4" /> {completed ? "خلصت الدرس" : "علّم إنك خلصته"}
              </button>
            ) : (
              <Link href={`/sign-in?next=/lessons/${lessonId}`} className="btn-line">
                سجل دخول عشان تتابع تقدمك
              </Link>
            )}
          </div>
          {lesson.description && <p className="mt-4 whitespace-pre-line text-[16px] text-mute">{lesson.description}</p>}

          <div className="mt-8 grid gap-px bg-line sm:grid-cols-2">
            {prev ? (
              <Link href={`/lessons/${prev.id}`} className="group flex items-center gap-3 bg-white p-4 hover:bg-bone">
                <ArrowRight className="size-4" />
                <div>
                  <div className="text-[12px] text-mute">الدرس اللي فات</div>
                  <div className="font-bold">{prev.title}</div>
                </div>
              </Link>
            ) : (
              <div className="bg-white" />
            )}
            {next && (
              <Link href={`/lessons/${next.id}`} className="group flex items-center justify-end gap-3 bg-white p-4 text-left hover:bg-bone">
                <div>
                  <div className="text-[12px] text-mute">الدرس الجاي</div>
                  <div className="font-bold">{next.title}</div>
                </div>
                <ArrowLeft className="size-4" />
              </Link>
            )}
          </div>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          {lesson.pdfUrl && (
            <a href={lesson.pdfUrl} target="_blank" rel="noreferrer" download className="group flex items-center gap-4 border border-ink p-5 hover:bg-ink hover:text-white">
              <FileText className="size-8 text-crimson" />
              <div className="min-w-0 flex-1">
                <div className="font-bold">ملزمة الدرس</div>
                <div className="truncate text-[12.5px] text-mute group-hover:text-white/60">{lesson.pdfName || "PDF"}</div>
              </div>
              <Download className="size-5" />
            </a>
          )}
          {exams.length > 0 && (
            <div>
              <div className="label mb-2">امتحن نفسك على الدرس</div>
              <div className="space-y-px bg-line">
                {exams.map((e) => (
                  <Link key={e.id} href={`/exams/${e.id}`} className="flex items-center gap-3 bg-white p-4 hover:bg-bone">
                    <ClipboardList className="size-5 text-crimson" />
                    <div className="flex-1">
                      <div className="font-bold">{e.title}</div>
                      <div className="text-[12.5px] text-mute">
                        {n(e.questionCount)} سؤال · {n(e.durationMinutes)} دقيقة
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
          <Link href="/ask" className="flex items-center gap-3 bg-ink p-5 text-white hover:bg-crimson">
            <Sparkles className="size-5" />
            <div>
              <div className="font-bold">في حاجة مش واضحة؟</div>
              <div className="text-[13px] text-white/70">اسأل مساعد عاطف الذكي</div>
            </div>
          </Link>
          <div>
            <div className="label mb-2">دروس الكورس</div>
            <ol className="border-t border-line">
              {siblings.map((s, i) => (
                <li key={s.id}>
                  <Link
                    href={`/lessons/${s.id}`}
                    className={cn(
                      "flex gap-3 border-b border-line px-1 py-2.5 text-[14px]",
                      s.id === lesson.id ? "font-bold text-crimson" : "hover:bg-bone",
                    )}
                  >
                    <span className="w-6 text-mute">{n(i + 1)}</span> {s.title}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </Shell>
  );
}

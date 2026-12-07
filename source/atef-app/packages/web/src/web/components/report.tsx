import { Link } from "wouter";
import { Check } from "lucide-react";
import { Empty, HeatBar, Reveal } from "./common";
import { branchName, date, heat, n } from "../lib/format";
import { cn } from "../lib/utils";

type Report = {
  attempts: { id: number; examTitle: string; percent: number; score: number; total: number; createdAt: Date | string; branch: string }[];
  completedLessons: { lessonId: number; title: string; courseTitle: string; createdAt: Date | string }[];
  stats: { examsTaken: number; average: number; best: number; lessonsCompleted: number };
  branches: { branch: string; average: number; count: number }[];
};

export function ReportView({ report, linkAttempts }: { report: Report; linkAttempts?: boolean }) {
  const { stats, attempts, branches, completedLessons } = report;
  const cards = [
    { v: stats.examsTaken, l: "امتحان اتحل", suffix: "" },
    { v: stats.average, l: "متوسط الدرجات", suffix: "٪" },
    { v: stats.best, l: "أعلى درجة", suffix: "٪" },
    { v: stats.lessonsCompleted, l: "درس خلصته", suffix: "" },
  ];
  const grid = [...attempts].reverse().slice(-60);

  return (
    <div className="space-y-14">
      <div className="grid grid-cols-2 border-r border-t border-ink md:grid-cols-4">
        {cards.map((c, i) => (
          <Reveal key={c.l} delay={i * 0.05} className="border-b border-l border-ink p-5">
            <div className={cn("font-display text-[44px] font-extrabold leading-none", i === 1 && "text-crimson")}>
              {n(c.v)}
              {c.suffix}
            </div>
            <div className="mt-2 text-[13.5px] text-mute">{c.l}</div>
          </Reveal>
        ))}
      </div>

      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="mb-1 text-[22px] font-extrabold">خريطة الدرجات</h2>
          <p className="mb-5 text-[13.5px] text-mute">كل مربع امتحان — كل ما اللون أغمق كل ما الدرجة أعلى.</p>
          {!grid.length ? (
            <Empty title="لسه ما امتحنتش">ادخل على الامتحانات وابدأ أول امتحان.</Empty>
          ) : (
            <>
              <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(28px, 1fr))" }}>
                {grid.map((a) => (
                  <div key={a.id} title={`${a.examTitle} — ${a.percent}%`} className={cn("flex aspect-square items-center justify-center text-[10px] font-bold", heat(a.percent))}>
                    {n(a.percent)}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 text-[12px] text-mute">
                أقل
                {["bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"].map((c) => (
                  <span key={c} className={cn("block size-3", c)} />
                ))}
                أعلى
              </div>
            </>
          )}
        </div>
        <div className="md:col-span-5">
          <h2 className="mb-5 text-[22px] font-extrabold">مستواك في كل فرع</h2>
          {!branches.length ? (
            <p className="text-[14px] text-mute">هيظهر هنا بعد أول امتحان.</p>
          ) : (
            <div className="space-y-4">
              {[...branches].sort((a, b) => b.average - a.average).map((b) => (
                <div key={b.branch}>
                  <div className="mb-1.5 flex justify-between text-[14px]">
                    <span className="font-semibold">{branchName(b.branch)}</span>
                    <span className="text-mute">
                      {n(b.average)}٪ · {n(b.count)} امتحان
                    </span>
                  </div>
                  <HeatBar value={b.average} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="mb-5 text-[22px] font-extrabold">آخر الامتحانات</h2>
          {!attempts.length ? (
            <p className="text-[14px] text-mute">مفيش امتحانات لسه.</p>
          ) : (
            <div className="border-t border-ink">
              {attempts.slice(0, 15).map((a) => {
                const row = (
                  <>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">{a.examTitle}</div>
                      <div className="text-[12.5px] text-mute">
                        {branchName(a.branch)} · {date(a.createdAt)}
                      </div>
                    </div>
                    <span className="text-[13px] text-mute">
                      {n(a.score)}/{n(a.total)}
                    </span>
                    <span className={cn("w-14 py-1 text-center font-display text-[14px] font-bold", heat(a.percent))}>{n(a.percent)}٪</span>
                  </>
                );
                return linkAttempts ? (
                  <Link key={a.id} href={`/attempts/${a.id}`} className="flex items-center gap-4 border-b border-line py-3 hover:bg-bone">
                    {row}
                  </Link>
                ) : (
                  <div key={a.id} className="flex items-center gap-4 border-b border-line py-3">
                    {row}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="md:col-span-5">
          <h2 className="mb-5 text-[22px] font-extrabold">دروس خلصتها</h2>
          {!completedLessons.length ? (
            <p className="text-[14px] text-mute">علّم على الدروس اللي بتخلصها عشان تتابع تقدمك.</p>
          ) : (
            <ul className="border-t border-ink">
              {completedLessons.slice(0, 12).map((l) => (
                <li key={l.lessonId}>
                  <Link href={`/lessons/${l.lessonId}`} className="flex items-center gap-3 border-b border-line py-2.5 hover:bg-bone">
                    <span className="flex size-6 items-center justify-center bg-crimson text-white">
                      <Check className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[14.5px] font-semibold">{l.title}</div>
                      <div className="truncate text-[12px] text-mute">{l.courseTitle}</div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

import { ORPCError } from "@orpc/server";
import { requireCourse } from "../lib/course-access";
import { z } from "zod";
import { and, count, desc, eq } from "drizzle-orm";
import { authed } from "../middleware/auth";
import { db } from "../database";
import { attempts, courses, exams, lessonProgress, lessons, user as userTable } from "../database/schema";
import { STAGE_IDS } from "../lib/constants";

export async function studentReport(userId: string) {
  const att = await db
    .select({
      id: attempts.id,
      examId: attempts.examId,
      score: attempts.score,
      total: attempts.total,
      durationSeconds: attempts.durationSeconds,
      createdAt: attempts.createdAt,
      examTitle: exams.title,
      branch: exams.branch,
      stage: exams.stage,
    })
    .from(attempts)
    .innerJoin(exams, eq(exams.id, attempts.examId))
    .where(eq(attempts.userId, userId))
    .orderBy(desc(attempts.createdAt));

  const done = await db
    .select({
      lessonId: lessonProgress.lessonId,
      createdAt: lessonProgress.createdAt,
      title: lessons.title,
      courseId: lessons.courseId,
      courseTitle: courses.title,
    })
    .from(lessonProgress)
    .innerJoin(lessons, eq(lessons.id, lessonProgress.lessonId))
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(eq(lessonProgress.userId, userId))
    .orderBy(desc(lessonProgress.createdAt));

  const pct = (s: number, t: number) => (t ? Math.round((s / t) * 100) : 0);
  const average = att.length ? Math.round(att.reduce((a, r) => a + pct(r.score, r.total), 0) / att.length) : 0;

  const byBranch = new Map<string, { sum: number; n: number }>();
  for (const a of att) {
    const cur = byBranch.get(a.branch) ?? { sum: 0, n: 0 };
    cur.sum += pct(a.score, a.total);
    cur.n++;
    byBranch.set(a.branch, cur);
  }

  return {
    attempts: att.map((a) => ({ ...a, percent: pct(a.score, a.total) })),
    completedLessons: done,
    stats: {
      examsTaken: att.length,
      average,
      best: att.length ? Math.max(...att.map((a) => pct(a.score, a.total))) : 0,
      lessonsCompleted: done.length,
    },
    branches: [...byBranch.entries()].map(([branch, v]) => ({ branch, average: Math.round(v.sum / v.n), count: v.n })),
  };
}

export const me = {
  /** Current user incl. role. The very first user to sign in becomes the platform admin. */
  get: authed.handler(async ({ context }) => {
    let [row] = await db.select().from(userTable).where(eq(userTable.id, context.user.id));
    const [admins] = await db.select({ n: count() }).from(userTable).where(eq(userTable.role, "admin"));
    if (row && (admins?.n ?? 0) === 0) {
      [row] = await db.update(userTable).set({ role: "admin" }).where(eq(userTable.id, row.id)).returning();
    }
    return {
      id: row!.id,
      name: row!.name,
      email: row!.email,
      image: row!.image,
      role: (row!.role ?? "student") as "student" | "admin",
      stage: row!.stage,
    };
  }),

  setStage: authed.input(z.object({ stage: z.enum(STAGE_IDS) })).handler(async ({ input, context }) => {
    await db.update(userTable).set({ stage: input.stage }).where(eq(userTable.id, context.user.id));
    return { ok: true };
  }),

  toggleLesson: authed
    .input(z.object({ lessonId: z.number(), done: z.boolean() }))
    .handler(async ({ input, context }) => {
      const [lesson] = await db.select({ courseId: lessons.courseId }).from(lessons).where(eq(lessons.id, input.lessonId));
      if (!lesson) throw new ORPCError("NOT_FOUND");
      await requireCourse(lesson.courseId, context.user.id);
      if (input.done) {
        await db
          .insert(lessonProgress)
          .values({ userId: context.user.id, lessonId: input.lessonId })
          .onConflictDoNothing();
      } else {
        await db
          .delete(lessonProgress)
          .where(and(eq(lessonProgress.userId, context.user.id), eq(lessonProgress.lessonId, input.lessonId)));
      }
      return { ok: true };
    }),

  report: authed.handler(({ context }) => studentReport(context.user.id)),
};

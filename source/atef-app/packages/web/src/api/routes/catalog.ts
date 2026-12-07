import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { and, asc, count, desc, eq, inArray, sql } from "drizzle-orm";
import { withUser } from "../middleware/auth";
import { base } from "../__core/app";
import { db } from "../database";
import { courses, lessons, exams, examQuestions, lessonProgress, questions } from "../database/schema";
import { courseAccess } from "../lib/course-access";
import { lessonMediaUrl } from "../lib/s3";
import { orderThirdPrepModels } from "../lib/practice-model-order";
import { STAGE_IDS } from "../lib/constants";

async function lessonCounts(courseIds: number[]) {
  if (!courseIds.length) return new Map<number, number>();
  const rows = await db
    .select({ courseId: lessons.courseId, n: count() })
    .from(lessons)
    .where(inArray(lessons.courseId, courseIds))
    .groupBy(lessons.courseId);
  return new Map(rows.map((r) => [r.courseId, r.n]));
}

export const catalog = {
  /** Public stats for the landing page. */
  overview: base.handler(async () => {
    const [[c], [l], [e], [q]] = await Promise.all([
      db.select({ n: count() }).from(courses).where(eq(courses.published, true)),
      db.select({ n: count() }).from(lessons),
      db.select({ n: count() }).from(exams).where(eq(exams.published, true)),
      db.select({ n: count() }).from(questions).where(eq(questions.inBank, true)),
    ]);
    const perStage = await db
      .select({ stage: courses.stage, n: count() })
      .from(courses)
      .where(eq(courses.published, true))
      .groupBy(courses.stage);
    return {
      courses: c?.n ?? 0,
      lessons: l?.n ?? 0,
      exams: e?.n ?? 0,
      questions: q?.n ?? 0,
      perStage: Object.fromEntries(perStage.map((r) => [r.stage, r.n])) as Record<string, number>,
    };
  }),

  courses: base
    .input(z.object({ stage: z.enum(STAGE_IDS).optional(), branch: z.string().optional() }).optional())
    .handler(async ({ input }) => {
      const conds = [eq(courses.published, true)];
      if (input?.stage) conds.push(eq(courses.stage, input.stage));
      if (input?.branch) conds.push(eq(courses.branch, input.branch));
      const rows = await db
        .select()
        .from(courses)
        .where(and(...conds))
        .orderBy(asc(courses.sortOrder), desc(courses.createdAt));
      const counts = await lessonCounts(rows.map((r) => r.id));
      return rows.map((r) => ({ ...r, lessonCount: counts.get(r.id) ?? 0 }));
    }),

  latestLessons: base.handler(async () => {
    return db
      .select({
        id: lessons.id,
        title: lessons.title,
        courseId: lessons.courseId,
        courseTitle: courses.title,
        stage: courses.stage,
        branch: courses.branch,
        hasVideo: sql<boolean>`${lessons.videoUrl} is not null`.mapWith(Boolean),
        hasPdf: sql<boolean>`${lessons.pdfUrl} is not null`.mapWith(Boolean),
        createdAt: lessons.createdAt,
      })
      .from(lessons)
      .innerJoin(courses, eq(courses.id, lessons.courseId))
      .where(eq(courses.published, true))
      .orderBy(desc(lessons.createdAt))
      .limit(6);
  }),

  course: withUser.input(z.object({ id: z.number() })).handler(async ({ input, context }) => {
    const [course] = await db.select().from(courses).where(eq(courses.id, input.id));
    if (!course || !course.published) throw new ORPCError("NOT_FOUND", { message: "الكورس مش موجود" });
    const access = await courseAccess(course.id, context.user?.id);
    const list = await db
      .select({
        id: lessons.id, title: lessons.title, term: lessons.term,
        description: access.allowed ? lessons.description : sql<string>`''`,
        hasVideo: sql<boolean>`${lessons.videoUrl} is not null`.mapWith(Boolean),
        hasPdf: sql<boolean>`${lessons.pdfUrl} is not null`.mapWith(Boolean),
      })
      .from(lessons)
      .where(eq(lessons.courseId, course.id))
      .orderBy(asc(lessons.sortOrder), asc(lessons.id));
    const courseExams = await db
      .select({ id: exams.id, title: exams.title, durationMinutes: exams.durationMinutes, term: lessons.term,
        isPdf: sql<boolean>`${exams.pdfKey} is not null and not exists (select 1 from ${examQuestions} where ${examQuestions.examId} = ${exams.id})`.mapWith(Boolean) })
      .from(exams)
      .leftJoin(lessons, eq(exams.lessonId, lessons.id))
      .where(and(eq(exams.courseId, course.id), eq(exams.published, true)))
      .orderBy(desc(exams.createdAt));
    let done: number[] = [];
    if (access.allowed && context.user && list.length) {
      const rows = await db
        .select({ lessonId: lessonProgress.lessonId })
        .from(lessonProgress)
        .where(
          and(
            eq(lessonProgress.userId, context.user.id),
            inArray(
              lessonProgress.lessonId,
              list.map((l) => l.id),
            ),
          ),
        );
      done = rows.map((r) => r.lessonId);
    }
    return { course, lessons: list, exams: orderThirdPrepModels(courseExams, () => course.id), completedLessonIds: done, access };
  }),

  lesson: withUser.input(z.object({ id: z.number() })).handler(async ({ input, context }) => {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, input.id));
    if (!lesson) throw new ORPCError("NOT_FOUND", { message: "الدرس مش موجود" });
    const [course] = await db.select().from(courses).where(eq(courses.id, lesson.courseId));
    if (!course || !course.published) throw new ORPCError("NOT_FOUND");
    const access = await courseAccess(course.id, context.user?.id);
    if (!access.allowed) return { course, locked: true as const, title: lesson.title, term: lesson.term };
    const [videoUrl, pdfUrl] = await Promise.all([lessonMediaUrl(lesson.videoUrl, access.expiresAt), lessonMediaUrl(lesson.pdfUrl, access.expiresAt)]);
    const siblings = await db
      .select({ id: lessons.id, title: lessons.title })
      .from(lessons)
      .where(and(eq(lessons.courseId, course.id), eq(lessons.term, lesson.term)))
      .orderBy(asc(lessons.sortOrder), asc(lessons.id));
    const lessonExams = await db
      .select()
      .from(exams)
      .where(and(eq(exams.lessonId, lesson.id), eq(exams.published, true)));
    const withCounts = await Promise.all(
      lessonExams.map(async (e) => {
        const [r] = await db.select({ n: count() }).from(examQuestions).where(eq(examQuestions.examId, e.id));
        return { ...e, questionCount: r?.n ?? 0 };
      }),
    );
    let completed = false;
    if (context.user) {
      const [p] = await db
        .select()
        .from(lessonProgress)
        .where(and(eq(lessonProgress.userId, context.user.id), eq(lessonProgress.lessonId, lesson.id)));
      completed = !!p;
    }
    return { lesson: { ...lesson, videoUrl, pdfUrl }, course, siblings, exams: withCounts, completed, locked: false as const };
  }),
};

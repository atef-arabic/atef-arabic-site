import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { and, asc, count, desc, eq, inArray, like, sql } from "drizzle-orm";
import { admin as adminProc } from "../middleware/auth";
import { db } from "../database";
import {
  attempts,
  courses,
  examQuestions,
  exams,
  lessonProgress,
  lessons,
  questions,
  user as userTable,
} from "../database/schema";
import { publicUrl, s3 } from "../lib/s3";
import { BRANCH_IDS, BANK_TOPIC_IDS, GRADE_COUNT, STAGE_IDS } from "../lib/constants";
import { studentReport } from "./me";

const courseInput = z.object({
  title: z.string().min(2),
  description: z.string().default(""),
  stage: z.enum(STAGE_IDS),
  branch: z.enum(BRANCH_IDS),
  coverUrl: z.string().nullable().optional(),
  monthlyPrice: z.number().int().positive().max(1_000_000).nullable().optional(),
  annualPrice: z.number().int().positive().max(1_000_000).nullable().optional(),
  published: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

const lessonInput = z.object({
  term: z.union([z.literal(1), z.literal(2)]).optional(),
  courseId: z.number(),
  title: z.string().min(2),
  description: z.string().default(""),
  videoUrl: z.string().nullable().optional(),
  pdfUrl: z.string().nullable().optional(),
  pdfName: z.string().nullable().optional(),
  sortOrder: z.number().int().default(0),
});

const questionInput = z.object({
  text: z.string().min(2),
  type: z.enum(["mcq", "tf", "written", "handwriting", "ungraded"]).default("mcq"),
  options: z.array(z.string().min(1)).max(6),
  correctIndex: z.number().int().min(-1),
  explanation: z.string().default(""),
  stage: z.enum(STAGE_IDS),
  branch: z.enum(BRANCH_IDS),
  grade: z.number().int().min(1).max(6).nullable().optional(),
  term: z.number().int().min(1).max(2).nullable().optional(),
  topic: z.enum(BANK_TOPIC_IDS).nullable().optional(),
  inBank: z.boolean().default(true),
});

const examInput = z.object({
  title: z.string().min(2),
  description: z.string().default(""),
  stage: z.enum(STAGE_IDS),
  branch: z.enum([...BRANCH_IDS, "general"]),
  courseId: z.number().nullable().optional(),
  lessonId: z.number().nullable().optional(),
  durationMinutes: z.number().int().min(0).max(300).default(20),
  published: z.boolean().default(true),
});

const checkQ = (q: z.infer<typeof questionInput>) => {
  if (q.grade != null && q.grade > (GRADE_COUNT[q.stage] ?? 0))
    throw new ORPCError("BAD_REQUEST", { message: "اختار صف من المرحلة دي" });
  if (q.type === "written" || q.type === "handwriting" || q.type === "ungraded") {
    const validOptions = q.type === "ungraded" ? q.options.length >= 2 : q.options.length === 0;
    if (!validOptions || q.inBank || q.correctIndex !== -1 || !q.explanation.trim())
      throw new ORPCError("BAD_REQUEST", { message: "أضف إجابة نموذجية أو معيار مراجعة، واحفظ السؤال للامتحان فقط" });
    return;
  }
  if (q.options.length < 2 || q.correctIndex < 0 || q.correctIndex >= q.options.length)
    throw new ORPCError("BAD_REQUEST", { message: "الإجابة الصحيحة لازم تكون من الاختيارات" });
};

export const admin = {
  upload: adminProc
    .input(z.object({ filename: z.string(), contentType: z.string(), folder: z.enum(["videos", "pdfs", "images", "previews"]) }))
    .handler(async ({ input }) => {
      if (input.folder === "previews" && input.contentType !== "video/mp4") throw new ORPCError("BAD_REQUEST", { message: "ارفع فيديو بصيغة MP4" });
      const safe = input.filename.replace(/[^\w.-]+/g, "_").slice(-80) || "file";
      const key = `${input.folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safe}`;
      const isPublic = input.folder === "images" || input.folder === "previews";
      const url = await getSignedUrl(
        s3,
        new PutObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
          ContentType: input.contentType,
          ...(isPublic ? { ACL: "public-read" as const } : {}),
        }),
        { expiresIn: 3600, ...(isPublic ? { signableHeaders: new Set(["x-amz-acl"]) } : {}) },
      );
      return { url, key, value: input.folder === "images" ? publicUrl(key) : key };
    }),

  overview: adminProc.handler(async () => {
    const [[s], [c], [l], [e], [q], [a]] = await Promise.all([
      db.select({ n: count() }).from(userTable).where(eq(userTable.role, "student")),
      db.select({ n: count() }).from(courses),
      db.select({ n: count() }).from(lessons),
      db.select({ n: count() }).from(exams),
      db.select({ n: count() }).from(questions),
      db.select({ n: count(), avg: sql<number>`avg(cast(${attempts.score} as real) * 100 / nullif(${attempts.total}, 0))` }).from(attempts),
    ]);
    const recent = await db
      .select({
        id: attempts.id,
        score: attempts.score,
        total: attempts.total,
        createdAt: attempts.createdAt,
        examTitle: exams.title,
        userName: userTable.name,
        userId: userTable.id,
      })
      .from(attempts)
      .innerJoin(exams, eq(exams.id, attempts.examId))
      .innerJoin(userTable, eq(userTable.id, attempts.userId))
      .orderBy(desc(attempts.createdAt))
      .limit(8);
    return {
      students: s?.n ?? 0,
      courses: c?.n ?? 0,
      lessons: l?.n ?? 0,
      exams: e?.n ?? 0,
      questions: q?.n ?? 0,
      attempts: a?.n ?? 0,
      average: Math.round(Number(a?.avg ?? 0)),
      recent,
    };
  }),

  // ---------- courses ----------
  courses: adminProc.handler(async () => {
    const rows = await db.select().from(courses).orderBy(asc(courses.sortOrder), desc(courses.createdAt));
    const counts = await db.select({ courseId: lessons.courseId, n: count() }).from(lessons).groupBy(lessons.courseId);
    const m = new Map(counts.map((r) => [r.courseId, r.n]));
    return rows.map((r) => ({ ...r, lessonCount: m.get(r.id) ?? 0 }));
  }),
  course: adminProc.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    const [course] = await db.select().from(courses).where(eq(courses.id, input.id));
    if (!course) throw new ORPCError("NOT_FOUND");
    const list = await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, input.id))
      .orderBy(asc(lessons.sortOrder), asc(lessons.id));
    return { course, lessons: list };
  }),
  createCourse: adminProc.input(courseInput).handler(async ({ input }) => {
    const [row] = await db.insert(courses).values({ ...input, isPaid: true }).returning();
    return row!;
  }),
  updateCourse: adminProc.input(courseInput.extend({ id: z.number() })).handler(async ({ input }) => {
    const { id, ...rest } = input;
    const [row] = await db.update(courses).set(rest).where(eq(courses.id, id)).returning();
    return row!;
  }),
  deleteCourse: adminProc.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    await db.delete(courses).where(eq(courses.id, input.id));
    return { ok: true };
  }),

  // ---------- lessons ----------
  createLesson: adminProc.input(lessonInput).handler(async ({ input }) => {
    const [row] = await db.insert(lessons).values(input).returning();
    return row!;
  }),
  updateLesson: adminProc.input(lessonInput.extend({ id: z.number() })).handler(async ({ input }) => {
    const { id, ...rest } = input;
    const [row] = await db.update(lessons).set(rest).where(eq(lessons.id, id)).returning();
    return row!;
  }),
  deleteLesson: adminProc.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    await db.delete(lessons).where(eq(lessons.id, input.id));
    return { ok: true };
  }),
  allLessons: adminProc.handler(() =>
    db
      .select({ id: lessons.id, title: lessons.title, courseId: lessons.courseId, courseTitle: courses.title })
      .from(lessons)
      .innerJoin(courses, eq(courses.id, lessons.courseId))
      .orderBy(asc(courses.id), asc(lessons.sortOrder)),
  ),

  // ---------- question bank ----------
  questions: adminProc
    .input(z.object({ stage: z.string().optional(), branch: z.string().optional(), grade: z.number().int().optional(), term: z.number().int().min(1).max(2).optional(), q: z.string().optional() }).optional())
    .handler(async ({ input }) => {
      const conds = [eq(questions.inBank, true)];
      if (input?.stage) conds.push(eq(questions.stage, input.stage));
      if (input?.branch) conds.push(eq(questions.branch, input.branch));
      if (input?.grade) conds.push(eq(questions.grade, input.grade));
      if (input?.term) conds.push(eq(questions.term, input.term));
      if (input?.q) conds.push(like(questions.text, `%${input.q}%`));
      const rows = await db.select().from(questions).where(and(...conds)).orderBy(desc(questions.createdAt), desc(questions.id)).limit(2000);
      return rows.map((r) => ({ ...r, options: JSON.parse(r.options) as string[] }));
    }),
  createQuestion: adminProc.input(questionInput).handler(async ({ input }) => {
    checkQ(input);
    const [row] = await db
      .insert(questions)
      .values({ ...input, options: JSON.stringify(input.options) })
      .returning();
    return row!;
  }),
  updateQuestion: adminProc.input(questionInput.extend({ id: z.number() })).handler(async ({ input }) => {
    checkQ(input);
    const { id, ...rest } = input;
    const [row] = await db
      .update(questions)
      .set({ ...rest, options: JSON.stringify(rest.options) })
      .where(eq(questions.id, id))
      .returning();
    return row!;
  }),
  deleteQuestion: adminProc.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    await db.delete(questions).where(eq(questions.id, input.id));
    return { ok: true };
  }),

  // ---------- exams ----------
  exams: adminProc.handler(async () => {
    const rows = await db.select().from(exams).orderBy(desc(exams.createdAt));
    const qc = await db.select({ examId: examQuestions.examId, n: count() }).from(examQuestions).groupBy(examQuestions.examId);
    const ac = await db.select({ examId: attempts.examId, n: count() }).from(attempts).groupBy(attempts.examId);
    const qm = new Map(qc.map((r) => [r.examId, r.n]));
    const am = new Map(ac.map((r) => [r.examId, r.n]));
    return rows.map((r) => ({ ...r, questionCount: qm.get(r.id) ?? 0, attemptCount: am.get(r.id) ?? 0 }));
  }),
  exam: adminProc.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    const [exam] = await db.select().from(exams).where(eq(exams.id, input.id));
    if (!exam) throw new ORPCError("NOT_FOUND");
    const rows = await db
      .select({ q: questions, sortOrder: examQuestions.sortOrder })
      .from(examQuestions)
      .innerJoin(questions, eq(questions.id, examQuestions.questionId))
      .where(eq(examQuestions.examId, exam.id))
      .orderBy(asc(examQuestions.sortOrder), asc(questions.id));
    return { exam, questions: rows.map((r) => ({ ...r.q, options: JSON.parse(r.q.options) as string[] })) };
  }),
  createExam: adminProc.input(examInput).handler(async ({ input }) => {
    const [row] = await db.insert(exams).values(input).returning();
    return row!;
  }),
  updateExam: adminProc.input(examInput.extend({ id: z.number() })).handler(async ({ input }) => {
    const { id, ...rest } = input;
    const [row] = await db.update(exams).set(rest).where(eq(exams.id, id)).returning();
    return row!;
  }),
  deleteExam: adminProc.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    await db.delete(exams).where(eq(exams.id, input.id));
    return { ok: true };
  }),
  /** Write a new question directly into an exam (also saved to the bank unless inBank=false). */
  addExamQuestion: adminProc
    .input(z.object({ examId: z.number(), question: questionInput }))
    .handler(async ({ input }) => {
      checkQ(input.question);
      const [q] = await db
        .insert(questions)
        .values({ ...input.question, options: JSON.stringify(input.question.options) })
        .returning();
      const [m] = await db
        .select({ n: sql<number>`coalesce(max(${examQuestions.sortOrder}), 0)` })
        .from(examQuestions)
        .where(eq(examQuestions.examId, input.examId));
      await db.insert(examQuestions).values({ examId: input.examId, questionId: q!.id, sortOrder: Number(m?.n ?? 0) + 1 });
      return q!;
    }),
  attachQuestions: adminProc
    .input(z.object({ examId: z.number(), questionIds: z.array(z.number()).min(1) }))
    .handler(async ({ input }) => {
      const [m] = await db
        .select({ n: sql<number>`coalesce(max(${examQuestions.sortOrder}), 0)` })
        .from(examQuestions)
        .where(eq(examQuestions.examId, input.examId));
      let order = Number(m?.n ?? 0);
      await db
        .insert(examQuestions)
        .values(input.questionIds.map((questionId) => ({ examId: input.examId, questionId, sortOrder: ++order })))
        .onConflictDoNothing();
      return { ok: true };
    }),
  detachQuestion: adminProc
    .input(z.object({ examId: z.number(), questionId: z.number() }))
    .handler(async ({ input }) => {
      await db
        .delete(examQuestions)
        .where(and(eq(examQuestions.examId, input.examId), eq(examQuestions.questionId, input.questionId)));
      // Questions written only for this exam (not in bank) are removed entirely.
      const [q] = await db.select().from(questions).where(eq(questions.id, input.questionId));
      if (q && !q.inBank) await db.delete(questions).where(eq(questions.id, q.id));
      return { ok: true };
    }),

  // ---------- students ----------
  students: adminProc.input(z.object({ q: z.string().optional() }).optional()).handler(async ({ input }) => {
    const conds = [eq(userTable.role, "student")];
    if (input?.q) conds.push(like(userTable.name, `%${input.q}%`));
    const users = await db.select().from(userTable).where(and(...conds)).orderBy(desc(userTable.createdAt));
    const ids = users.map((u) => u.id);
    const stats = ids.length
      ? await db
          .select({
            userId: attempts.userId,
            n: count(),
            avg: sql<number>`avg(cast(${attempts.score} as real) * 100 / nullif(${attempts.total}, 0))`,
            last: sql<number>`max(${attempts.createdAt})`,
          })
          .from(attempts)
          .where(inArray(attempts.userId, ids))
          .groupBy(attempts.userId)
      : [];
    const lp = ids.length
      ? await db
          .select({ userId: lessonProgress.userId, n: count() })
          .from(lessonProgress)
          .where(inArray(lessonProgress.userId, ids))
          .groupBy(lessonProgress.userId)
      : [];
    const sm = new Map(stats.map((s) => [s.userId, s]));
    const lm = new Map(lp.map((s) => [s.userId, s.n]));
    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image,
      stage: u.stage,
      createdAt: u.createdAt,
      examsTaken: sm.get(u.id)?.n ?? 0,
      average: Math.round(Number(sm.get(u.id)?.avg ?? 0)),
      lessonsCompleted: lm.get(u.id) ?? 0,
    }));
  }),
  student: adminProc.input(z.object({ id: z.string() })).handler(async ({ input }) => {
    const [u] = await db.select().from(userTable).where(eq(userTable.id, input.id));
    if (!u) throw new ORPCError("NOT_FOUND");
    const report = await studentReport(u.id);
    return {
      user: { id: u.id, name: u.name, email: u.email, image: u.image, stage: u.stage, createdAt: u.createdAt },
      ...report,
    };
  }),
  setRole: adminProc
    .input(z.object({ id: z.string(), role: z.enum(["student", "admin"]) }))
    .handler(async ({ input }) => {
      await db.update(userTable).set({ role: input.role }).where(eq(userTable.id, input.id));
      return { ok: true };
    }),
};

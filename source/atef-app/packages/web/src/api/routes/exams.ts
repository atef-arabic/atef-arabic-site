import { lessonMediaUrl } from "../lib/s3";
import { orderThirdPrepModels } from "../lib/practice-model-order";
import { linkedCourseId, requireCourse } from "../lib/course-access";
import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { and, asc, count, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { authed, withUser } from "../middleware/auth";
import { db } from "../database";
import { attempts, examQuestions, exams as examsTable, questions } from "../database/schema";
import { BANK_TOPIC_IDS, STAGE_IDS } from "../lib/constants";

type Answer = number | string;
const splitQuestion = (text: string) => {
  const parts = text.split("\n---\n");
  return parts.length === 3 ? { section: parts[0]!, passage: parts[1]!, text: parts[2]! } : { section: "", passage: "", text };
};
const autoScored = (q: typeof questions.$inferSelect) => q.type === "mcq" || q.type === "tf";
function reviewQuestion(q: typeof questions.$inferSelect, answer?: Answer) {
  const chosen = typeof answer === "number" ? answer : null;
  return {
    id: q.id, ...splitQuestion(q.text), type: q.type, options: parseOptions(q.options),
    chosen, response: typeof answer === "string" ? answer : null,
    correctIndex: q.correctIndex, correct: autoScored(q) && chosen === q.correctIndex,
    explanation: q.explanation,
  };
}

const parseOptions = (s: string): string[] => {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
};

async function examQuestionRows(examId: number) {
  return db
    .select({ q: questions })
    .from(examQuestions)
    .innerJoin(questions, eq(questions.id, examQuestions.questionId))
    .where(eq(examQuestions.examId, examId))
    .orderBy(asc(examQuestions.sortOrder), asc(questions.id));
}

export const exams = {
  list: withUser
    .input(z.object({ stage: z.enum(STAGE_IDS).optional(), branch: z.string().optional() }).optional())
    .handler(async ({ input, context }) => {
      const conds = [eq(examsTable.published, true)];
      if (input?.stage) conds.push(eq(examsTable.stage, input.stage));
      if (input?.branch) conds.push(eq(examsTable.branch, input.branch));
      const rows = await db.select().from(examsTable).where(and(...conds)).orderBy(desc(examsTable.createdAt));
      const ids = rows.map((r) => r.id);
      const qc = ids.length
        ? await db
            .select({ examId: examQuestions.examId, n: count() })
            .from(examQuestions)
            .where(inArray(examQuestions.examId, ids))
            .groupBy(examQuestions.examId)
        : [];
      const qMap = new Map(qc.map((r) => [r.examId, r.n]));
      let best = new Map<number, { score: number; total: number }>();
      if (context.user && ids.length) {
        const rs = await db
          .select({
            examId: attempts.examId,
            score: sql<number>`max(${attempts.score})`,
            total: sql<number>`max(${attempts.total})`,
          })
          .from(attempts)
          .where(and(eq(attempts.userId, context.user.id), inArray(attempts.examId, ids)))
          .groupBy(attempts.examId);
        best = new Map(rs.map((r) => [r.examId, { score: Number(r.score), total: Number(r.total) }]));
      }
      return orderThirdPrepModels(rows, (exam) => exam.courseId)
        .map(({ pdfKey, ...r }) => ({ ...r, hasPdf: !!pdfKey, isPdf: !!pdfKey && !qMap.get(r.id), questionCount: qMap.get(r.id) ?? 0, best: best.get(r.id) ?? null }))
        .filter((r) => r.hasPdf ? r.courseId != null : r.questionCount > 0);
    }),

  /** Exam paper for taking — correct answers are never sent. */
  take: authed.input(z.object({ id: z.number() })).handler(async ({ input, context }) => {
    const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, input.id));
    if (!exam || !exam.published) throw new ORPCError("NOT_FOUND", { message: "الامتحان مش موجود" });
    const { pdfKey, ...details } = exam;
    const courseId = await linkedCourseId(exam);
    if (pdfKey && courseId == null) throw new ORPCError("NOT_FOUND");
    const access = courseId == null ? null : await requireCourse(courseId, context.user.id);
    const rows = await examQuestionRows(exam.id);
    if (pdfKey && !rows.length) {
      const pdfUrl = await lessonMediaUrl(pdfKey, access?.expiresAt);
      if (!pdfUrl) throw new ORPCError("FORBIDDEN", { message: "فعّل اشتراك الكورس الأول" });
      return { exam: details, pdfUrl, questions: [] };
    }
    return {
      exam: details,
      pdfUrl: null,
      questions: rows.map(({ q }) => ({ id: q.id, ...splitQuestion(q.text), type: q.type === "ungraded" ? "mcq" : q.type, options: parseOptions(q.options) })),
    };
  }),

  submit: authed
    .input(
      z.object({
        id: z.number(),
        answers: z.record(z.string(), z.union([z.number().int().min(0).max(5), z.string().max(6000)])).refine((a) => Object.keys(a).length <= 500),
        durationSeconds: z.number().int().min(0).default(0),
      }),
    )
    .handler(async ({ input, context }) => {
      const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, input.id));
      if (!exam || !exam.published) throw new ORPCError("NOT_FOUND", { message: "الامتحان مش موجود" });
      const courseId = await linkedCourseId(exam);
      if (exam.pdfKey && courseId == null) throw new ORPCError("NOT_FOUND");
      const access = courseId == null ? null : await requireCourse(courseId, context.user.id);
      const rows = await examQuestionRows(exam.id);
      if (!rows.length) throw new ORPCError("BAD_REQUEST", { message: "مفيش أسئلة للتسليم في الامتحان ده" });
      const answers: Record<string, Answer> = {};
      for (const { q } of rows) {
        const answer = input.answers[String(q.id)];
        if (answer === undefined) continue;
        const valid = q.type === "written" ? typeof answer === "string"
          : q.type === "handwriting" ? answer === 0
          : typeof answer === "number" && answer < parseOptions(q.options).length;
        if (!valid) throw new ORPCError("BAD_REQUEST", { message: "في إجابة بصيغة غير صالحة" });
        if (typeof answer !== "string" || answer.trim()) answers[String(q.id)] = typeof answer === "string" ? answer.trim() : answer;
      }
      const review = rows.map(({ q }) => reviewQuestion(q, answers[String(q.id)]));
      const score = review.filter((q) => q.correct).length;
      const total = rows.filter(({ q }) => autoScored(q)).length;
      const pdfUrl = exam.pdfKey ? await lessonMediaUrl(exam.pdfKey, access?.expiresAt).catch(() => null) : null;
      const [attempt] = await db
        .insert(attempts)
        .values({
          userId: context.user.id,
          examId: exam.id,
          score,
          total,
          answers: JSON.stringify(answers),
          durationSeconds: input.durationSeconds,
        })
        .returning();
      return { attemptId: attempt!.id, score, total, review, examTitle: exam.title, pdfUrl };
    }),

  /** Review a past attempt. */
  attempt: authed.input(z.object({ id: z.number() })).handler(async ({ input, context }) => {
    const [a] = await db
      .select()
      .from(attempts)
      .where(and(eq(attempts.id, input.id), eq(attempts.userId, context.user.id)));
    if (!a) throw new ORPCError("NOT_FOUND");
    const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, a.examId));
    const courseId = exam ? await linkedCourseId(exam) : null;
    if (exam?.pdfKey && courseId == null) throw new ORPCError("NOT_FOUND");
    const access = courseId == null ? null : await requireCourse(courseId, context.user.id);
    const pdfUrl = exam?.pdfKey ? await lessonMediaUrl(exam.pdfKey, access?.expiresAt).catch(() => null) : null;
    const answers = JSON.parse(a.answers) as Record<string, Answer>;
    const rows = await examQuestionRows(a.examId);
    return {
      attemptId: a.id,
      score: a.score,
      total: a.total,
      examTitle: exam?.title ?? "",
      pdfUrl,
      review: rows.map(({ q }) => reviewQuestion(q, answers[String(q.id)])),
    };
  }),

  /** Question-bank practice: random questions with answers, checked on the client. */
  practice: withUser
    .input(
      z.object({
        stage: z.enum(STAGE_IDS).optional(),
        branch: z.string().optional(),
        grade: z.number().int().min(1).max(6).optional(),
        term: z.number().int().min(1).max(2).optional(),
        topic: z.enum(BANK_TOPIC_IDS).optional(),
        limit: z.number().int().min(1).max(30).default(10),
      }),
    )
    .handler(async ({ input }) => {
      const conds = [eq(questions.inBank, true)];
      if (input.stage) conds.push(eq(questions.stage, input.stage));
      if (input.branch) conds.push(eq(questions.branch, input.branch));
      if (input.grade) conds.push(or(eq(questions.grade, input.grade), isNull(questions.grade))!);
      if (input.term) conds.push(eq(questions.term, input.term));
      if (input.topic) conds.push(eq(questions.topic, input.topic));
      const rows = await db
        .select()
        .from(questions)
        .where(and(...conds))
        .orderBy(sql`random()`)
        .limit(input.limit);
      return rows.map((q) => ({ ...q, options: parseOptions(q.options) }));
    }),

  bankStats: withUser.handler(async () => {
    const rows = await db
      .select({ stage: questions.stage, branch: questions.branch, grade: questions.grade, term: questions.term, topic: questions.topic, n: count() })
      .from(questions)
      .where(eq(questions.inBank, true))
      .groupBy(questions.stage, questions.branch, questions.grade, questions.term, questions.topic);
    return rows;
  }),
};

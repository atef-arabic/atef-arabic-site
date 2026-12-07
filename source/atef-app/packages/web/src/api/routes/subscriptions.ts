import { timingSafeEqual, createHash } from "node:crypto";
import { ORPCError } from "@orpc/server";
import { and, count, desc, eq, lte, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../database";
import { courseRequests as requests, courses, passRateLimits, studentPasses, user } from "../database/schema";
import { subscriptionPlans, termEnd } from "../lib/subscription-term";
import { accountAccess, effectiveStatus } from "../lib/course-access";
import { admin, authed } from "../middleware/auth";
import { notifySubscription, subscriptionEmailReady } from "../services/subscription-email";

const digest = (value: string) => createHash("sha256").update(value).digest();

export const subscriptions = {
  status: authed.handler(({ context }) => accountAccess(context.user.id)),
  redeem: authed.input(z.object({ code: z.string().trim().min(1).max(80) })).handler(async ({ input, context }) => {
    const userId = context.user.id;
    if ((await accountAccess(userId)).studentPass) return { ok: true };
    const code = process.env.STUDENT_ACCESS_CODE;
    if (!code) throw new ORPCError("SERVICE_UNAVAILABLE", { message: "تفعيل كود الطلاب مش متاح حاليًا" });
    const window = Math.floor(Date.now() / 900_000);
    const [row] = await db.insert(passRateLimits).values({ userId, window, tries: 1 }).onConflictDoUpdate({
      target: passRateLimits.userId,
      set: { window, tries: sql`case when ${passRateLimits.window} = ${window} then ${passRateLimits.tries} + 1 else 1 end` },
    }).returning({ tries: passRateLimits.tries });
    if ((row?.tries ?? 6) > 5) throw new ORPCError("TOO_MANY_REQUESTS", { message: "محاولات كتير. جرّب تاني بعد ربع ساعة" });
    if (!timingSafeEqual(digest(code), digest(input.code))) throw new ORPCError("BAD_REQUEST", { message: "الكود مش صحيح" });
    await db.insert(studentPasses).values({ userId }).onConflictDoNothing();
    return { ok: true };
  }),
  request: authed.input(z.object({
    courseId: z.number().int().positive(),
    plan: z.enum(subscriptionPlans),
  })).handler(async ({ input, context }) => {
    const userId = context.user.id;
    const [course] = await db.select({ id: courses.id, title: courses.title, monthlyPrice: courses.monthlyPrice, annualPrice: courses.annualPrice }).from(courses)
      .where(and(eq(courses.id, input.courseId), eq(courses.published, true)));
    if (!course) throw new ORPCError("NOT_FOUND", { message: "الكورس مش موجود" });
    if ((await accountAccess(userId)).all) throw new ORPCError("CONFLICT", { message: "الكورس متاح لحسابك بالفعل" });
    const id = crypto.randomUUID();
    const now = new Date();
    const values = {
      id, method: "other" as const, reference: id, createdAt: now, plan: input.plan,
      expiresAt: null, quotedPrice: input.plan === "monthly" ? course.monthlyPrice : course.annualPrice,
    };
    const [saved] = await db.insert(requests).values({ ...values, userId, courseId: course.id }).onConflictDoUpdate({
      target: [requests.userId, requests.courseId],
      set: { ...values, status: "pending", reviewedAt: null, reviewedBy: null, emailSent: false },
      setWhere: or(
        and(eq(requests.status, "rejected"), lte(requests.createdAt, new Date(now.getTime() - 300_000))),
        and(eq(requests.status, "approved"), lte(requests.expiresAt, now)),
      ),
    }).returning({ id: requests.id });
    if (!saved) throw new ORPCError("CONFLICT", { message: "فيه طلب موجود بالفعل، أو لسه معاد إعادة الإرسال ماجاش" });
    if (await notifySubscription(course.title, id)) {
      await db.update(requests).set({ emailSent: true }).where(eq(requests.id, id));
    }
    return { id: saved.id, plan: input.plan };
  }),
  mine: authed.handler(async ({ context }) => {
    const rows = await db.select({
      id: requests.id, courseId: courses.id, title: courses.title, status: requests.status,
      plan: requests.plan, expiresAt: requests.expiresAt,
    }).from(requests).innerJoin(courses, eq(courses.id, requests.courseId))
      .where(and(eq(requests.userId, context.user.id), eq(courses.published, true))).orderBy(desc(requests.createdAt));
    return rows.map((row) => ({ ...row, status: effectiveStatus(row) }));
  }),
  pending: admin.handler(async () => {
    const [row] = await db.select({ n: count() }).from(requests).where(eq(requests.status, "pending"));
    return row?.n ?? 0;
  }),
  inbox: admin.input(z.union([z.object({ id: z.uuid() }), z.object({ status: z.enum(["pending", "approved", "rejected"]) })])).handler(async ({ input }) => ({
    emailReady: subscriptionEmailReady(),
    items: await db.select({
      id: requests.id, status: requests.status, method: requests.method, reference: requests.reference,
      createdAt: requests.createdAt, emailSent: requests.emailSent, courseId: courses.id, title: courses.title,
      name: user.name, email: user.email, plan: requests.plan, quotedPrice: requests.quotedPrice, expiresAt: requests.expiresAt,
    }).from(requests).innerJoin(courses, eq(courses.id, requests.courseId)).innerJoin(user, eq(user.id, requests.userId))
      .where("id" in input ? eq(requests.id, input.id) : eq(requests.status, input.status)).orderBy(desc(requests.createdAt)).limit(100),
  })),
  retryEmail: admin.input(z.object({ id: z.uuid() })).handler(async ({ input }) => {
    const [row] = await db.select({ id: requests.id, emailSent: requests.emailSent, title: courses.title })
      .from(requests).innerJoin(courses, eq(courses.id, requests.courseId))
      .where(and(eq(requests.id, input.id), eq(requests.status, "pending")));
    if (!row) throw new ORPCError("NOT_FOUND", { message: "الطلب مش في قائمة الانتظار" });
    if (row.emailSent) return { ok: true };
    if (!(await notifySubscription(row.title, row.id))) {
      throw new ORPCError("SERVICE_UNAVAILABLE", { message: "الإيميل ما اتبعتش. الطلب ما زال محفوظ في لوحة التحكم." });
    }
    await db.update(requests).set({ emailSent: true }).where(eq(requests.id, row.id));
    return { ok: true };
  }),
  review: admin.input(z.object({ id: z.uuid(), decision: z.enum(["approved", "rejected"]) })).handler(async ({ input, context }) => {
    const pending = and(eq(requests.id, input.id), eq(requests.status, "pending"));
    const [request] = await db.select({ plan: requests.plan }).from(requests).where(pending);
    if (!request) throw new ORPCError("CONFLICT", { message: "الطلب ده اتراجع بالفعل أو مش موجود" });
    const reviewedAt = new Date();
    const expiresAt = input.decision === "approved" && request.plan ? termEnd(reviewedAt, request.plan) : null;
    const [row] = await db.update(requests).set({
      status: input.decision, reviewedAt, expiresAt, reviewedBy: context.user.id,
    }).where(pending).returning({ id: requests.id });
    if (!row) throw new ORPCError("CONFLICT", { message: "الطلب ده اتراجع بالفعل أو مش موجود" });
    return { ok: true };
  }),
};

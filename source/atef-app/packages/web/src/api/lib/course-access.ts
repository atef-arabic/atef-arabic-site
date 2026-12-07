import { ORPCError } from "@orpc/server";
import { and, eq } from "drizzle-orm";
import { db } from "../database";
import { courseRequests, courses, lessons, studentPasses, user } from "../database/schema";

export async function accountAccess(userId?: string) {
  if (!userId) return { all: false, studentPass: false };
  const [[account], [pass]] = await Promise.all([
    db.select({ role: user.role }).from(user).where(eq(user.id, userId)),
    db.select({ id: studentPasses.userId }).from(studentPasses).where(eq(studentPasses.userId, userId)),
  ]);
  return { all: account?.role === "admin" || !!pass, studentPass: !!pass };
}

export function effectiveStatus(row: Pick<typeof courseRequests.$inferSelect, "status" | "expiresAt">, now = Date.now()) {
  return row.status === "approved" && row.expiresAt && row.expiresAt.getTime() <= now ? "expired" as const : row.status;
}

export async function courseAccess(courseId: number, userId?: string) {
  if (!userId) return { allowed: false, status: null, pending: null, expiresAt: null };
  const [{ all }, [request]] = await Promise.all([
    accountAccess(userId),
    db.select({ id: courseRequests.id, status: courseRequests.status, expiresAt: courseRequests.expiresAt, plan: courseRequests.plan }).from(courseRequests)
      .where(and(eq(courseRequests.userId, userId), eq(courseRequests.courseId, courseId))),
  ]);
  const status = request ? effectiveStatus(request) : null;
  return {
    allowed: all || status === "approved", status,
    pending: status === "pending" && request ? { id: request.id, plan: request.plan } : null,
    expiresAt: !all && status === "approved" ? request?.expiresAt ?? null : null,
  };
}

export async function requireCourse(courseId: number, userId: string) {
  const [course] = await db.select({ id: courses.id }).from(courses)
    .where(and(eq(courses.id, courseId), eq(courses.published, true)));
  if (!course) throw new ORPCError("NOT_FOUND");
  const access = await courseAccess(courseId, userId);
  if (!access.allowed) {
    throw new ORPCError("FORBIDDEN", { message: "فعّل اشتراك الكورس الأول" });
  }
  return access;
}

export async function linkedCourseId(item: { courseId: number | null; lessonId: number | null }) {
  if (item.lessonId == null) return item.courseId;
  const [lesson] = await db.select({ courseId: lessons.courseId }).from(lessons).where(eq(lessons.id, item.lessonId));
  return lesson?.courseId ?? item.courseId;
}

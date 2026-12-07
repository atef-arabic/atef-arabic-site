import { ORPCError } from "@orpc/server";
import { eq } from "drizzle-orm";
import { base } from "../__core/app";
import { auth } from "../auth";
import { db } from "../database";
import { user as userTable } from "../database/schema";

/** Optional auth — `context.user` is the session user or null. */
export const withUser = base.use(async ({ context, next }) => {
  const session = await auth.api.getSession({ headers: context.headers });
  return next({
    context: { user: session?.user ?? null, session: session?.session ?? null },
  });
});

/** Protected procedures — rejects unauthenticated calls; `context.user` is non-null. */
export const authed = base.use(async ({ context, next }) => {
  const session = await auth.api.getSession({ headers: context.headers });
  if (!session) throw new ORPCError("UNAUTHORIZED", { message: "سجّل دخولك الأول" });
  return next({ context: { user: session.user, session: session.session } });
});

/** Admin-only procedures. Role is re-read from the DB on every call. */
export const admin = authed.use(async ({ context, next }) => {
  const [row] = await db
    .select({ role: userTable.role })
    .from(userTable)
    .where(eq(userTable.id, context.user.id));
  if (row?.role !== "admin") throw new ORPCError("FORBIDDEN", { message: "الصفحة دي للأدمن بس" });
  return next();
});

import { eq } from "drizzle-orm";
import { db } from "../database";
import { courses, lessons } from "../database/schema";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Public pages + every published course and lesson, for Google. */
export async function sitemapXml(origin: string) {
  const [cs, ls] = await Promise.all([
    db.select({ id: courses.id, at: courses.createdAt }).from(courses).where(eq(courses.published, true)),
    db
      .select({ id: lessons.id, at: lessons.createdAt })
      .from(lessons)
      .innerJoin(courses, eq(lessons.courseId, courses.id))
      .where(eq(courses.published, true)),
  ]);
  const urls: { loc: string; at?: Date; pr: string }[] = [
    { loc: "/", pr: "1.0" },
    { loc: "/courses", pr: "0.9" },
    { loc: "/exams", pr: "0.8" },
    { loc: "/bank", pr: "0.7" },
    ...cs.map((r) => ({ loc: `/courses/${r.id}`, at: r.at, pr: "0.8" })),
    ...ls.map((r) => ({ loc: `/lessons/${r.id}`, at: r.at, pr: "0.7" })),
  ];
  const body = urls
    .map(
      (u) =>
        `<url><loc>${esc(origin + u.loc)}</loc>${u.at ? `<lastmod>${u.at.toISOString().slice(0, 10)}</lastmod>` : ""}<priority>${u.pr}</priority></url>`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
}

import { sqliteTable, text, integer, primaryKey, uniqueIndex, index } from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema";

export * from "./auth-schema";

const createdAt = () =>
  integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date());

/** Courses — grouped by stage (primary/prep/secondary) and branch (nahw, balagha...). */
export const courses = sqliteTable("courses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  stage: text("stage").notNull(),
  branch: text("branch").notNull(),
  coverUrl: text("cover_url"),
  // Course access is issued by a student pass or an approved course request.
  isPaid: integer("is_paid", { mode: "boolean" }).notNull().default(false),
  price: integer("price"),
  monthlyPrice: integer("monthly_price"),
  annualPrice: integer("annual_price"),
  published: integer("published", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

export const homeSettings = sqliteTable("home_settings", {
  id: integer("id").primaryKey(),
  previewVideoKey: text("preview_video_key"),
});

export const lessons = sqliteTable("lessons", {
  term: integer("term").$type<1 | 2>().notNull().default(1),
  id: integer("id").primaryKey({ autoIncrement: true }),
  courseId: integer("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  videoUrl: text("video_url"),
  pdfUrl: text("pdf_url"),
  pdfName: text("pdf_name"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

/** Question bank. options is a JSON string array. */
export const questions = sqliteTable("questions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull(),
  type: text("type").notNull().default("mcq"), // mcq | tf | written | handwriting | ungraded
  options: text("options").notNull(),
  correctIndex: integer("correct_index").notNull(),
  explanation: text("explanation").notNull().default(""),
  stage: text("stage").notNull(),
  branch: text("branch").notNull(),
  grade: integer("grade"), // 1..6 primary, 1..3 prep/secondary; null = all grades
  term: integer("term"),
  topic: text("topic"),
  inBank: integer("in_bank", { mode: "boolean" }).notNull().default(true),
  createdAt: createdAt(),
});

export const exams = sqliteTable("exams", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  stage: text("stage").notNull(),
  branch: text("branch").notNull(),
  courseId: integer("course_id").references(() => courses.id, { onDelete: "set null" }),
  lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
  durationMinutes: integer("duration_minutes").notNull().default(20),
  pdfKey: text("pdf_key"),
  published: integer("published", { mode: "boolean" }).notNull().default(true),
  createdAt: createdAt(),
});

export const examQuestions = sqliteTable(
  "exam_questions",
  {
    examId: integer("exam_id")
      .notNull()
      .references(() => exams.id, { onDelete: "cascade" }),
    questionId: integer("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.examId, t.questionId] })],
);

/** answers: JSON { [questionId]: chosenIndex | writtenResponse } */
export const attempts = sqliteTable("attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  examId: integer("exam_id")
    .notNull()
    .references(() => exams.id, { onDelete: "cascade" }),
  score: integer("score").notNull(),
  total: integer("total").notNull(),
  answers: text("answers").notNull(),
  durationSeconds: integer("duration_seconds").notNull().default(0),
  createdAt: createdAt(),
});

export const lessonProgress = sqliteTable(
  "lesson_progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    lessonId: integer("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

export const studentPasses = sqliteTable("student_passes", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
});

export const passRateLimits = sqliteTable("pass_rate_limits", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  window: integer("window").notNull(),
  tries: integer("tries").notNull(),
});

export const courseRequests = sqliteTable("course_requests", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  courseId: integer("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  method: text("method", { enum: ["instapay", "vodafone", "other"] }).notNull(),
  reference: text("reference").notNull(),
  plan: text("plan", { enum: ["monthly", "annual"] }),
  quotedPrice: integer("quoted_price"),
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).notNull().default("pending"),
  emailSent: integer("email_sent", { mode: "boolean" }).notNull().default(false),
  createdAt: createdAt(),
  reviewedAt: integer("reviewed_at", { mode: "timestamp" }),
  reviewedBy: text("reviewed_by").references(() => user.id, { onDelete: "set null" }),
}, (t) => [uniqueIndex("course_requests_user_course").on(t.userId, t.courseId), index("course_requests_status").on(t.status)]);

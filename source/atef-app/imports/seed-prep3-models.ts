import { eq, and } from '../packages/web/node_modules/drizzle-orm';
import { db } from '../packages/web/src/api/database';
import { courses, exams, questions, examQuestions } from '../packages/web/src/api/database/schema';
import { first, second } from './prep3-models';

const models = [[5, 1, first], [6, 2, second]] as const;
const [course] = await db.select().from(courses).where(eq(courses.id, 2));
if (course?.title !== 'الثالث الإعدادي' || course.stage !== 'prep') throw new Error('Unexpected course');
for (const [examId, model, items] of models) {
  if (items.length !== (model === 1 ? 26 : 24) || items.some((q,i) => q.n !== i+1 || (q.type === 'mcq' ? q.options.length !== 4 || !q.options[q.key] : q.key !== -1 || !q.answer))) throw new Error(`Invalid model ${model}`);
  const result = await db.transaction(async (tx) => {
    const [exam] = await tx.select().from(exams).where(and(eq(exams.id, examId),eq(exams.courseId, course.id)));
    if (!exam?.pdfKey?.startsWith(`pdfs/prep-3-term-1-model-${model}-`) || exam.lessonId !== null || !exam.published || exam.branch !== 'general') throw new Error(`Unexpected target ${examId}`);
    const current = await tx.select({ sortOrder: examQuestions.sortOrder, q: questions }).from(examQuestions).innerJoin(questions, eq(examQuestions.questionId, questions.id)).where(eq(examQuestions.examId, examId)).orderBy(examQuestions.sortOrder);
    const source = items.map((q) => ({text:[q.group.label,q.group.passage ?? '',q.text].join('\n---\n'), type:q.type, options:JSON.stringify(q.options), correctIndex:q.key, explanation:q.answer, branch:q.group.branch, stage:'prep', grade:3, term:1, inBank:false}));
    if (current.length) {
      if (current.length === source.length && current.every(({q,sortOrder}, i) => sortOrder === i + 1 && Object.entries(source[i]!).every(([k,v]) => q[k as keyof typeof q] === v))) return 'unchanged';
      throw new Error(`Existing questions differ for ${examId}; no overwrite performed`);
    }
    const keys = await tx.insert(questions).values(source).returning({id:questions.id});
    await tx.insert(examQuestions).values(keys.map(({id},i) => ({examId,questionId:id,sortOrder:i+1})));
    await tx.update(exams).set({ durationMinutes: 0, description: 'الترم الأول · حلّ الأسئلة على المنصة وراجع نموذج الإجابة بعد التسليم. بدون مؤقت.' }).where(eq(exams.id, examId));
    return 'inserted';
  });
  console.log(`Exam ${examId}: ${result}; ${items.length} questions, ${items.filter((q) => q.type === 'mcq').length} auto-graded.`);
}

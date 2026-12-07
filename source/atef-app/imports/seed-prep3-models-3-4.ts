import { createHash } from 'node:crypto';
import { PutObjectCommand, HeadObjectCommand } from '../packages/web/node_modules/@aws-sdk/client-s3';
import { eq, and } from '../packages/web/node_modules/drizzle-orm';
import { db } from '../packages/web/src/api/database';
import { courses, exams, questions, examQuestions } from '../packages/web/src/api/database/schema';
import { lessonMediaUrl, publicUrl, s3 } from '../packages/web/src/api/lib/s3';
import { third, fourth } from './prep3-models-3-4';

const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const docs = [
  { number:3, order:'الثالث', suffix:'WzuGmt', items:third, key:'031221012101' },
  { number:4, order:'الرابع', suffix:'rqvTph', items:fourth, key:'121310312010' },
] as const;
const choiceNumbers = '3,7,8,9,12,13,14,16,17,18,19,20';
const [course] = await db.select().from(courses).where(eq(courses.id,2));
if (course?.title !== 'الثالث الإعدادي' || course.stage !== 'prep' || !course.published) throw new Error('Unexpected course');
const plans = [];
for (const { number, order, suffix, items, key } of docs) {
  const choice = items.filter(q => q.type === 'mcq');
  if (items.length !== 27 || items.some((q,i) => q.n !== i+1 || !q.text || (q.type === 'mcq' ? q.options.length !== 4 || !q.options[q.key] : q.key !== -1 || !q.answer)) || choice.map(q => q.n).join(',') !== choiceNumbers || choice.map(q => q.key).join('') !== key || items[24]?.type !== 'handwriting' || items[25]?.type !== 'handwriting' || items[26]?.type !== 'written') throw new Error(`Invalid model ${number}`);
  const file = `النموذج_الاسترشادي_${order}_-_اللغة_العربية_للصف_الثالث_الإعدادي_-_أ._محمد_عاطف_${suffix}.pdf`;
  const bytes = Buffer.from(await Bun.file(`/home/user/Attachments/${file}`).arrayBuffer());
  if (bytes.subarray(0,5).toString() !== '%PDF-') throw new Error('Invalid PDF input');
  const hash = digest(bytes);
  const pdfKey = `pdfs/prep-3-term-1-model-${number}-${hash.slice(0,16)}.pdf`;
  const title = `النموذج الاسترشادي ${order} – اللغة العربية للصف الثالث الإعدادي`;
  const where = and(eq(exams.title,title), eq(exams.courseId,course.id));
  const found = await db.select().from(exams).where(where);
  if (found.length > 1 || (found.length && found[0]!.pdfKey !== pdfKey)) throw new Error(`Unexpected collision: ${number}`);
  const object = { Bucket:process.env.S3_BUCKET, Key:pdfKey };
  if (!found.length) await s3.send(new PutObjectCommand({...object, Body:bytes, ContentType:'application/pdf', CacheControl:'private, no-store', ContentDisposition:`inline; filename="prep-3-term-1-model-${number}.pdf"`}));
  const meta = await s3.send(new HeadObjectCommand(object));
  if (meta.ContentLength !== bytes.length || meta.ContentType !== 'application/pdf') throw new Error(`Unexpected storage metadata: ${number}`);
  const publicResponse = await fetch(publicUrl(pdfKey),{method:'HEAD'});
  if (![401,403,404].includes(publicResponse.status)) throw new Error(`Unexpected anonymous storage status ${publicResponse.status}`);
  const signed = await fetch((await lessonMediaUrl(pdfKey,new Date(Date.now()+60_000)))!);
  if (!signed.ok || digest(Buffer.from(await signed.arrayBuffer())) !== hash) throw new Error(`Original PDF mismatch: ${number}`);
  console.log(`Model ${number}: signed original verified, anonymous PDF denied (${publicResponse.status}).`);
  const source = items.map(q => ({text:[q.group.label,q.group.passage ?? '',q.text].join('\n---\n'),type:q.type,options:JSON.stringify(q.options),correctIndex:q.key,explanation:q.answer,branch:q.group.branch,stage:'prep',grade:3,term:1,inBank:false}));
  plans.push({title,where,pdfKey,source,number});
}

const results = await db.transaction(async tx => {
  const output = [];
  for (const { title, where, pdfKey, source, number } of plans) {
    const found = await tx.select().from(exams).where(where);
    if (found.length > 1) throw new Error(`Duplicate exam: ${number}`);
    const [existing] = found;
    if (existing) {
      if (existing.pdfKey !== pdfKey || existing.lessonId !== null || !existing.published || existing.stage !== 'prep' || existing.branch !== 'general' || existing.durationMinutes !== 0) throw new Error(`Existing exam differs: ${number}`);
      const current = await tx.select({sortOrder:examQuestions.sortOrder,q:questions}).from(examQuestions).innerJoin(questions,eq(examQuestions.questionId,questions.id)).where(eq(examQuestions.examId,existing.id)).orderBy(examQuestions.sortOrder);
      if (current.length !== source.length || current.some(({q,sortOrder},i) => sortOrder !== i+1 || Object.entries(source[i]!).some(([k,v]) => q[k as keyof typeof q] !== v))) throw new Error(`Existing questions differ for exam ${existing.id}; no overwrite performed`);
      output.push({number,id:existing.id,status:'unchanged'});
      continue;
    }
    const [exam] = await tx.insert(exams).values({title,description:'الترم الأول · حلّ الأسئلة على المنصة وراجع نموذج الإجابة بعد التسليم. بدون مؤقت.',stage:'prep',branch:'general',courseId:course.id,lessonId:null,durationMinutes:0,pdfKey,published:true}).returning({id:exams.id});
    if (!exam) throw new Error(`Exam insert failed: ${number}`);
    for (const [index, values] of [source.slice(0,14),source.slice(14)].entries()) {
      const inserted = await tx.insert(questions).values(values).returning({id:questions.id});
      if (inserted.length !== values.length) throw new Error(`Question insert failed: ${number}`);
      await tx.insert(examQuestions).values(inserted.map(({id},i) => ({examId:exam.id,questionId:id,sortOrder:index*14+i+1})));
    }
    output.push({number,id:exam.id,status:'inserted'});
  }
  return output;
});
for (const r of results) console.log(`Model ${r.number}: exam ${r.id}, ${r.status}; 27 questions, 12 auto-graded.`);

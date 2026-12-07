import { expect, test } from 'bun:test';
import { orderThirdPrepModels } from '../packages/web/src/api/lib/practice-model-order';

test('orders third-prep models, including a later seventh, without reordering other exams', () => {
  const titles = [
    'النموذج الاسترشادي السابع', 'النموذج الاسترشادي الأول', 'النَّموذج الإسترشادي السادس',
    'النموذج الاسترشادي الرابع', 'امتحان شامل', 'النموذج الاسترشادي الثاني – الصف الثالث الإعدادي',
    'النموذج الاسترشادي الثالث', 'النموذج الاسترشادي رقم (٥)', 'النموذج الاسترشادي رقم ۸',
    'النموذج الاسترشادي الأول', 'النموذج الاسترشادي 9', 'النموذج الاسترشادي للترم الأول',
  ];
  const rows = titles.map((title, index) => ({title, index, courseId: index === 9 ? 3 : 2}));
  expect(orderThirdPrepModels(rows, (r) => r.courseId).map((r) => r.index)).toEqual([1,5,6,3,4,7,2,0,8,9,10,11]);
  expect(rows[0]!.title).toBe('النموذج الاسترشادي السابع');
});

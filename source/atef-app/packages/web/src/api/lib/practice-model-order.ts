const THIRD_PREP_COURSE_ID = 2;
const ordinals = [
  "الاول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
];

function modelNumber(title: string): number | null {
  const normalized = title.normalize("NFKC")
    .replace(/[\p{M}\p{Cf}ـ]/gu, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15));
  const label = normalized.match(/^\s*النموذج\s+الاسترشادي[\s:–—-]+(?:رقم\s*)?[(（]?([\p{L}0-9]+)/u)?.[1];
  if (!label) return null;
  if (/^[0-9]+$/.test(label)) {
    const number = Number(label);
    return Number.isSafeInteger(number) && number > 0 ? number : null;
  }
  return ordinals.indexOf(label) + 1 || null;
}

/** Reorder only the third-prep series in its existing slots; keep other exams and ties in input order. */
export function orderThirdPrepModels<T extends { title: string }>(exams: readonly T[], courseOf: (exam: T) => number | null): T[] {
  const numbered = exams.map((exam, index) => ({ exam, index, number: courseOf(exam) === THIRD_PREP_COURSE_ID ? modelNumber(exam.title) : null }));
  const sorted = numbered.filter((entry) => entry.number !== null)
    .sort((a, b) => a.number! - b.number! || a.index - b.index);
  let next = 0;
  return numbered.map((entry) => entry.number === null ? entry.exam : sorted[next++]!.exam);
}

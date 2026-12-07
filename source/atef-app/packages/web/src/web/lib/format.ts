export { STAGES, BRANCHES, stageName, stageShort, branchName, gradesOf, gradeName, TERMS, termName, DERIVATION_TOPICS, PREP_TOPICS, PREP_ONE_TERM_ONE_TOPICS, PRIMARY_TOPICS, BANK_TOPICS, topicName } from "../../api/lib/constants";

export const n = (v: number | string) => Number(v).toLocaleString("ar-EG");
export const pct = (s: number, t: number) => (t ? Math.round((s / t) * 100) : 0);
export const date = (d: Date | string | number) =>
  new Date(d).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
export const errMsg = (e: unknown) =>
  (e as { message?: string })?.message || "حصلت مشكلة، جرّب تاني";
export function heat(p: number) {
  if (p >= 85) return "bg-heat-4 text-white";
  if (p >= 65) return "bg-heat-3 text-white";
  if (p >= 40) return "bg-heat-2 text-ink";
  return "bg-heat-1 text-ink";
}

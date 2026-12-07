export const subscriptionPlans = ["monthly", "annual"] as const;
export type SubscriptionPlan = (typeof subscriptionPlans)[number];

export function termEnd(start: Date, plan: SubscriptionPlan) {
  const end = new Date(start);
  const day = end.getUTCDate();
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + (plan === "annual" ? 12 : 1));
  const lastDay = new Date(end);
  lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0);
  end.setUTCDate(Math.min(day, lastDay.getUTCDate()));
  return end;
}

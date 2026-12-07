import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";
import { authClient } from "../lib/auth";

export const useSubscriptionStatus = () => useQuery(orpc.subscriptions.status.queryOptions());
export const useMySubscriptions = () => useQuery(orpc.subscriptions.mine.queryOptions({ refetchInterval: 15000 }));
export function usePendingSubscriptions() {
  const { data: session } = authClient.useSession();
  return useQuery(orpc.subscriptions.pending.queryOptions({ enabled: !!session, refetchInterval: 15000, retry: false }));
}
export const useSubscriptionInbox = (input: { status: "pending" | "approved" | "rejected" } | { id: string }) =>
  useQuery(orpc.subscriptions.inbox.queryOptions({ input, refetchInterval: 15000, retry: false }));

export function useSubscriptionActions() {
  const qc = useQueryClient();
  const refresh = () => Promise.all([
    qc.invalidateQueries({ queryKey: orpc.subscriptions.key() }),
    qc.invalidateQueries({ queryKey: orpc.catalog.course.key() }),
    qc.invalidateQueries({ queryKey: orpc.catalog.lesson.key() }),
    qc.invalidateQueries({ queryKey: orpc.exams.take.key() }),
  ]);
  return {
    redeem: useMutation(orpc.subscriptions.redeem.mutationOptions({ onSuccess: refresh })),
    request: useMutation(orpc.subscriptions.request.mutationOptions({ onSuccess: refresh })),
    retryEmail: useMutation(orpc.subscriptions.retryEmail.mutationOptions({ onSuccess: refresh })),
    review: useMutation(orpc.subscriptions.review.mutationOptions({ onSuccess: refresh })),
  };
}

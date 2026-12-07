import { lessonOptions } from "./catalog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";
import { authClient } from "../lib/auth";

export function useMe() {
  const { data: session, isPending, error: sessionError, refetch: retrySession } = authClient.useSession();
  const options = orpc.me.get.queryOptions({ enabled: !!session, staleTime: 60_000 });
  const q = useQuery({ ...options, queryKey: [...options.queryKey, session?.user.id] });
  return {
    session,
    me: session ? q.data : undefined,
    sessionPending: !session && isPending,
    sessionError,
    retrySession,
    profilePending: !!session && q.isPending,
    profileError: q.error,
    retryProfile: q.refetch,
    isLoading: (!session && isPending) || (!!session && q.isLoading),
    isAdmin: !!session && q.data?.role === "admin",
  };
}
export const useReport = () => useQuery(orpc.me.report.queryOptions());
export function useSetStage() {
  const qc = useQueryClient();
  return useMutation(orpc.me.setStage.mutationOptions({ onSuccess: () => qc.invalidateQueries({ queryKey: orpc.me.key() }) }));
}
export function useToggleLesson(lessonId: number) {
  const qc = useQueryClient();
  const { data } = authClient.useSession();
  const key = lessonOptions(lessonId, data?.user.id).queryKey;
  return useMutation(
    orpc.me.toggleLesson.mutationOptions({
      onMutate: async ({ done }) => {
        await qc.cancelQueries({ queryKey: key });
        const prev = qc.getQueryData(key);
        qc.setQueryData(key, (old: any) => (old ? { ...old, completed: done } : old));
        return { prev };
      },
      onError: (_e, _i, ctx) => qc.setQueryData(key, ctx?.prev),
      onSettled: () => {
        qc.invalidateQueries({ queryKey: orpc.catalog.key() });
        qc.invalidateQueries({ queryKey: orpc.me.key() });
      },
    }),
  );
}

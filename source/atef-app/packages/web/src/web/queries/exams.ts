import { authClient } from "../lib/auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export const useExams = (stage?: string, branch?: string) =>
  useQuery(orpc.exams.list.queryOptions({ input: { stage, branch } }));
export function useTakeExam(id: number) {
  const { data } = authClient.useSession();
  const opts = orpc.exams.take.queryOptions({
    input: { id },
    staleTime: (query) => query.state.data?.pdfUrl ? 0 : Infinity,
    refetchOnWindowFocus: false,
    retry: (failures, error) => !("status" in error && [401, 403, 404].includes(Number(error.status))) && failures < 2,
  });
  return useQuery({ ...opts, queryKey: [...opts.queryKey, data?.user.id] });
}
export const useSubmitExam = () => useMutation(orpc.exams.submit.mutationOptions());
export const useAttempt = (id: number) => useQuery(orpc.exams.attempt.queryOptions({ input: { id } }));
export const useBankStats = () => useQuery(orpc.exams.bankStats.queryOptions());
export const usePracticeMutation = () => useMutation(orpc.exams.practice.mutationOptions());

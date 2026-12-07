import { authClient } from "../lib/auth";
import { useQuery } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export const useOverview = () => useQuery(orpc.catalog.overview.queryOptions({ staleTime: 60_000 }));
export const useCourses = (stage?: string, branch?: string) =>
  useQuery(orpc.catalog.courses.queryOptions({ input: { stage, branch } }));
export const useLatestLessons = () => useQuery(orpc.catalog.latestLessons.queryOptions());
export const courseOptions = (id: number, account?: string) => {
  const opts = orpc.catalog.course.queryOptions({ input: { id } });
  return { ...opts, queryKey: [...opts.queryKey, account ?? "guest"] as const };
};
export const lessonOptions = (id: number, account?: string) => {
  const opts = orpc.catalog.lesson.queryOptions({ input: { id }, refetchOnWindowFocus: false });
  return { ...opts, queryKey: [...opts.queryKey, account ?? "guest"] as const };
};
export function useCourse(id: number) {
  const { data, isPending } = authClient.useSession();
  const opts = courseOptions(id, data?.user.id);
  const q = useQuery({ ...opts, enabled: !isPending, refetchInterval: (query) => {
    const access = query.state.data?.access;
    if (access?.status === "pending") return 15_000;
    if (!access?.expiresAt) return false;
    return Math.min(3_600_000, Math.max(1000, access.expiresAt.getTime() - Date.now()));
  } });
  return { ...q, isLoading: isPending || q.isLoading };
}
export function useLesson(id: number) {
  const { data, isPending } = authClient.useSession();
  const q = useQuery({ ...lessonOptions(id, data?.user.id), enabled: !isPending });
  return { ...q, isLoading: isPending || q.isLoading };
}

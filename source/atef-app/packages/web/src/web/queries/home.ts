import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export const useHomePreview = () => useQuery(orpc.home.preview.queryOptions({ staleTime: 60_000 }));

export function useSaveHomePreview() {
  const qc = useQueryClient();
  return useMutation(orpc.home.savePreview.mutationOptions({
    onSuccess: (saved) => qc.setQueryData(orpc.home.preview.queryOptions().queryKey, saved),
  }));
}

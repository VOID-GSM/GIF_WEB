"use client";

import { useQuery } from "@tanstack/react-query";

import { getAwardCandidateIntro } from "./api";
import { awardQueryKeys } from "./queryKeys";

export function useGetAwardCandidateIntro(
  projectId: number,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: awardQueryKeys.candidateIntro(projectId),
    queryFn: () => getAwardCandidateIntro(projectId),
    enabled,
  });
}

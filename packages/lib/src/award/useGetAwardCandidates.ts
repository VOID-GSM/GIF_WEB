"use client";

import { useQuery } from "@tanstack/react-query";

import { getAwardCandidates } from "./api";
import { awardQueryKeys } from "./queryKeys";
import type { AwardGrade } from "./types";

export function useGetAwardCandidates(
  grade: AwardGrade,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: awardQueryKeys.candidates(grade),
    queryFn: () => getAwardCandidates(grade).then((res) => res.data),
    enabled,
  });
}

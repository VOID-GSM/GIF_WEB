"use client";

import { useQuery } from "@tanstack/react-query";
import { awardQueryKeys, type AwardGrade, type AwardType } from "@repo/lib";

import { getAwardResult } from "../api";

// 투표 기간 중에도 실시간으로 볼 수 있어 주기적으로 다시 불러온다.
const RESULT_REFETCH_INTERVAL = 30_000;

export function useGetAwardResult(type: AwardType, grade: AwardGrade) {
  return useQuery({
    queryKey: awardQueryKeys.result(type, grade),
    queryFn: () => getAwardResult(type, grade).then((res) => res.data),
    refetchInterval: RESULT_REFETCH_INTERVAL,
  });
}

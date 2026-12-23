"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getScorePeriods, postScorePeriod } from "../api";
import { getApiErrorMessage } from "../lib/getApiErrorMessage";
import type { ScorePeriodCategory } from "../model/types";

const scorePeriodKey = ["score", "period"] as const;

// 영역별 평가 기간(MAJOR·REPORT·SOCIAL·VOTE). 설정된 적이 없는 영역은 기본 기간이 isDefault=true로 온다.
export function useGetScorePeriods() {
  return useQuery({
    queryKey: scorePeriodKey,
    queryFn: async () => (await getScorePeriods()).data,
  });
}

export function useGetScorePeriod(category: ScorePeriodCategory) {
  const query = useGetScorePeriods();
  return { ...query, data: query.data?.find((p) => p.category === category) };
}

// 시작일만 바꿀 수 있다(마감은 12/29 23:59:59 고정). MASTER가 아니면 서버가 400을 준다.
export function useSetScorePeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postScorePeriod,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scorePeriodKey });
      toast.success("평가 시작일이 설정되었습니다.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "평가 시작일 설정에 실패했습니다. 잠시 후 다시 시도해주세요."));
    },
  });
}

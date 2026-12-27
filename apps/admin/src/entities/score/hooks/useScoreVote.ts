"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getScoreVote, getScoreVoteResult, getScoreVoters, putScoreVote } from "../api";
import { getApiErrorMessage, getApiErrorStatus } from "../lib/getApiErrorMessage";
import type { VoteGrade } from "../model/types";

export const scoreVoteKeys = {
  all: ["score", "vote"] as const,
  mine: (grade: VoteGrade) => ["score", "vote", grade] as const,
  result: (grade: VoteGrade) => ["score", "vote", "result", grade] as const,
  voters: (grade: VoteGrade) => ["score", "vote", "voters", grade] as const,
};

// 로그인한 선생님이 해당 학년에 고른 1·2·3등. 한 번도 안 골랐으면 셋 다 null이다(404 아님).
// VOID 계정·adminRole 없는 계정은 403이므로 호출 측에서 enabled로 막는다.
export function useGetScoreVote(grade: VoteGrade, enabled = true) {
  return useQuery({
    queryKey: scoreVoteKeys.mine(grade),
    queryFn: async () => (await getScoreVote(grade)).data,
    enabled,
  });
}

// 학년별 득표 집계. 표가 없는 팀도 0점으로 포함되며 기간 중에도 실시간으로 바뀐다.
export function useGetScoreVoteResult(grade: VoteGrade, enabled = true) {
  return useQuery({
    queryKey: scoreVoteKeys.result(grade),
    queryFn: async () => (await getScoreVoteResult(grade)).data,
    enabled,
  });
}

// 학년별로 어떤 선생님이 투표했는지(여부·마지막 저장 시각). 화면은 MASTER만 열 수 있게 enabled로 막는다.
export function useGetScoreVoters(grade: VoteGrade, enabled = true) {
  return useQuery({
    queryKey: scoreVoteKeys.voters(grade),
    queryFn: async () => (await getScoreVoters(grade)).data,
    enabled,
  });
}

export function usePutScoreVote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (...args: Parameters<typeof putScoreVote>) => (await putScoreVote(...args)).data,
    onSuccess: (saved) => {
      // 응답이 저장 직후 값이라 그대로 캐시에 넣어, 재조회 전에도 폼이 저장값과 일치하게 한다.
      queryClient.setQueryData(scoreVoteKeys.mine(saved.grade), saved);
      queryClient.invalidateQueries({ queryKey: scoreVoteKeys.result(saved.grade) });
      queryClient.invalidateQueries({ queryKey: scoreVoteKeys.voters(saved.grade) });
      queryClient.invalidateQueries({ queryKey: ["score", "rank"] });
      toast.success("순위 선정을 저장했습니다.");
    },
    onError: (error) => {
      if (getApiErrorStatus(error) === 409) {
        toast.error("다른 창에서 동시에 저장되었습니다. 다시 시도해주세요.");
        return;
      }
      if (getApiErrorStatus(error) === 403) {
        toast.error("순위를 선정할 권한이 없는 계정입니다.");
        return;
      }
      toast.error(getApiErrorMessage(error, "순위 선정 저장에 실패했습니다. 잠시 후 다시 시도해주세요."));
    },
  });
}

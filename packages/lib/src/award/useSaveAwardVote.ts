"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { putAwardVote } from "./api";
import {
  AWARD_SETTING_CHANGED_CODES,
  PROFILE_REQUIRED_ERROR_CODE,
  getApiErrorCode,
  getAwardVoteErrorCode,
} from "./errors";
import { awardQueryKeys } from "./queryKeys";
import { getVotedProjectId, type AwardVoteStatus } from "./types";

export function useSaveAwardVote() {
  const t = useTranslations("vote.toast");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: putAwardVote,
    onSuccess: ({ data }, request) => {
      const before = queryClient.getQueryData<AwardVoteStatus>(
        awardQueryKeys.myVote,
      );
      const changed =
        getVotedProjectId(before?.votes, request.type, request.grade) !==
        undefined;
      // 응답이 저장 직후 전체 투표 현황이라 그대로 캐시에 넣는다.
      queryClient.setQueryData(awardQueryKeys.myVote, data);
      toast.success(changed ? t("changed") : t("success"));
    },
    onError: (error) => {
      // 프로필 미입력 외부 사용자는 인터셉터가 가입 화면으로 보낸다.
      if (getApiErrorCode(error) === PROFILE_REQUIRED_ERROR_CODE) return;

      const code = getAwardVoteErrorCode(error);
      if (code && AWARD_SETTING_CHANGED_CODES.includes(code)) {
        queryClient.invalidateQueries({ queryKey: awardQueryKeys.myVote });
      }
      toast.error(code ? t(`error.${code}`) : t("error.default"));
    },
  });
}

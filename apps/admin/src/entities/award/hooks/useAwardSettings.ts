"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { awardQueryKeys, getApiErrorCode } from "@repo/lib";

import { getAwardSettings, patchAwardSettings } from "../api";

const SETTINGS_ERROR_MESSAGE: Record<string, string> = {
  SETTINGS_FORBIDDEN: "투표 설정은 아이디어 페스티벌 담당(MASTER)만 바꿀 수 있습니다.",
  INVALID_VOTING_PERIOD: "시작 시각은 종료 시각보다 이전이어야 합니다.",
  PUBLISH_WHILE_VOTING:
    "투표가 끝난 뒤에만 결과를 공개할 수 있습니다. 공개 중에 종료 시각을 미래로 옮기려면 먼저 비공개로 바꿔 주세요.",
  SETTINGS_CONFLICT: "다른 담당자와 동시에 저장했습니다. 다시 시도해 주세요.",
};

export function useGetAwardSettings({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: awardQueryKeys.settings,
    queryFn: () => getAwardSettings().then((res) => res.data),
    enabled,
  });
}

export function usePatchAwardSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: patchAwardSettings,
    onSuccess: ({ data }) => {
      // 응답이 저장 직후 설정이라 그대로 캐시에 넣는다.
      queryClient.setQueryData(awardQueryKeys.settings, data);
      // 투표 가능 여부·열린 상, 공개 결과(랭크 페이지)가 바뀌었을 수 있다.
      queryClient.invalidateQueries({ queryKey: awardQueryKeys.myVote });
      queryClient.invalidateQueries({ queryKey: ["score", "notice"] });
      toast.success("투표 설정을 저장했습니다.");
    },
    onError: (error) => {
      const code = getApiErrorCode(error);
      if (code === "SETTINGS_CONFLICT") {
        queryClient.invalidateQueries({ queryKey: awardQueryKeys.settings });
      }
      toast.error(
        (code && SETTINGS_ERROR_MESSAGE[code]) ??
          "투표 설정 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      );
    },
  });
}

"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  connectGithub,
  disconnectGithub,
  syncGithub,
} from "../api/userApi";
import { CURRENT_USER_QUERY_KEY } from "./useCurrentUser";

export function useConnectGithub() {
  const queryClient = useQueryClient();
  const t = useTranslations("github.toast");
  return useMutation({
    mutationFn: connectGithub,
    onSuccess: (user) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, user);
      toast.success(
        user.githubUsername
          ? t("connectedAs", { username: user.githubUsername })
          : t("connected"),
      );
    },
    // 실패 안내는 콜백 화면의 인라인 에러 카드가 맡는다 (토스트와 중복 표시 방지).
  });
}

export function useDisconnectGithub() {
  const queryClient = useQueryClient();
  const t = useTranslations("github.toast");
  return useMutation({
    mutationFn: disconnectGithub,
    onSuccess: (user) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, user);
      toast.success(t("disconnected"));
    },
    onError: () => {
      toast.error(t("disconnectError"));
    },
  });
}

export function useSyncGithub() {
  const queryClient = useQueryClient();
  const t = useTranslations("github.toast");
  return useMutation({
    // 서버가 이번 동기화로 얻은 코인(earnedCoin)을 함께 내려주므로 사전 잔액 조회 없이 응답만 쓴다.
    mutationFn: syncGithub,
    onSuccess: ({ earnedCoin, ...user }) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, user);
      toast.success(
        earnedCoin > 0
          ? t("synced", { earned: earnedCoin })
          : t("noNewCommits"),
      );
    },
    onError: (error) => {
      if (!isAxiosError<{ message?: string }>(error)) {
        toast.error(t("syncError"));
        return;
      }
      // 응답이 없으면(타임아웃·네트워크 끊김) 서버는 이미 코인을 지급했을 수 있어 잔액을 다시 불러온다.
      if (!error.response) {
        queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
        toast.error(t("syncNoResponse"));
        return;
      }
      // 502 중 토큰 만료(GitHub 401)만 재연동이 필요하다. 호출 한도 초과·통신 실패는 기다리면 풀리므로
      // 재연동을 권하지 않는다(재연동하면 연동 이전 미동기화 커밋은 보상받지 못함).
      // 서버가 502 사유를 별도 코드 없이 message 로만 구분해 문구로 판별한다.
      if (
        error.response.status === 502 &&
        error.response.data?.message?.includes("연동이 만료")
      ) {
        toast.error(t("syncTokenExpired"));
        return;
      }
      toast.error(t("syncError"));
    },
  });
}

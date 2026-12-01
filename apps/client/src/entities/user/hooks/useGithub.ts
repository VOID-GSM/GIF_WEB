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
      // 502: GitHub API 호출 실패(토큰 만료·호출 한도 초과·통신 실패) — 재연동으로 풀리는 경우가 많다.
      if (isAxiosError(error) && error.response?.status === 502) {
        toast.error(t("syncGithubError"));
        return;
      }
      toast.error(t("syncError"));
    },
  });
}

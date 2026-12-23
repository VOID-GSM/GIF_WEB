"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { postExternalProfile } from "../api";

// 외부 사용자(Google 로그인) 첫 가입 — 이름·휴대전화번호·만 14세·약관 동의를 저장한다.
// 서버는 토큰을 재발급하지 않고 profileCompleted 를 매번 계산하므로 내 정보만 다시 불러온다.
export function usePostExternalProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postExternalProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    },
  });
}

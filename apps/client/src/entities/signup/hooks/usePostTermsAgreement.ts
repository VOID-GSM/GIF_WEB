"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { postTermsAgreement } from "../api";

// 재학생 첫 로그인 약관 동의 — 서버는 토큰을 재발급하지 않고 termsAgreed 를 매번 계산하므로 내 정보만 다시 불러온다.
export function usePostTermsAgreement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postTermsAgreement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    },
  });
}

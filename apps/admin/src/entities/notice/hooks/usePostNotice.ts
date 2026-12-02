"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "sonner";

import { postNotice } from "../api";
import { NOTICE_QUERY_KEY } from "./useGetNotices";

export function usePostNotice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postNotice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTICE_QUERY_KEY });
      toast.success("공지가 등록되었습니다.");
    },
    // 선생님 태그 검증 실패(중복·본인·최대 인원 등)는 서버 메시지를 그대로 보여 준다.
    onError: (error) => {
      const message = isAxiosError<{ message?: unknown }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(
        typeof message === "string" && message.trim()
          ? message
          : "공지 등록에 실패했습니다. 다시 시도해주세요.",
      );
    },
  });
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { postScoreNotice, getScoreNotice } from "../api";
import { setCookieValue } from "@repo/lib";

export function useGetScoreNotice() {
  return useQuery({
    queryKey: ["score", "notice"],
    queryFn: async () => (await getScoreNotice()).data,
  });
}

export function useScoreNotice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postScoreNotice,
    onSuccess: () => {
      setCookieValue("rank_announced", "1", {
        path: "/",
        maxAge: 60 * 60 * 24,
      });
      queryClient.invalidateQueries({ queryKey: ["score", "notice"] });
      toast.success("심사 결과를 공지했습니다.");
    },
    onError: () => {
      toast.error("공지를 실패했습니다.");
    },
  });
}

"use client";

import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { createProject } from "./projectApi";

export function useCreateProject() {
  const t = useTranslations("project.toast");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", "me"] });
      // 생성하면 팀장이 되므로 내 정보의 clientRole·projectId 와 마이페이지 팀 목록도 갱신한다
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      queryClient.invalidateQueries({ queryKey: ["mypage"] });
      toast.success(t("created"));
    },
    onError: () => {
      toast.error(t("createError"));
    },
  });
}

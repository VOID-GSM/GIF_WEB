"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { patchDeadlineCompliance } from "../api/api";
import { formSubmissionsQueryKey } from "./useGetFormSubmissions";

// 마감 준수 여부 변경 — 학생회는 자기 팀 제출을 바꿀 수 없어 서버가 403을 준다.
export function useUpdateDeadlineCompliance(formId: number) {
  const t = useTranslations("form.councilSubmissions.toast");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: patchDeadlineCompliance,
    onSuccess: (_, { deadlineComplied }) => {
      queryClient.invalidateQueries({
        queryKey: formSubmissionsQueryKey(formId),
      });
      // 내 팀 양식 목록·제출 상세의 준수 여부도 함께 갱신
      queryClient.invalidateQueries({ queryKey: ["form", "list"] });
      queryClient.invalidateQueries({ queryKey: ["form", "my-submit"] });
      toast.success(deadlineComplied ? t("changedToMet") : t("changedToNotMet"));
    },
    onError: (error) => {
      toast.error(
        error instanceof Error && error.message.includes("403")
          ? t("forbidden")
          : t("changeError"),
      );
    },
  });
}

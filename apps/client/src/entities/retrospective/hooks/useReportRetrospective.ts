"use client";

import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { reportRetrospective } from "../api/retrospectiveEngagementApi";
import { getErrorStatus } from "../lib/getErrorStatus";
import type { ReportRequest } from "../model/type";

// 신고해도 글은 바로 숨겨지지 않는다 — 관리자가 확인해 숨기거나 삭제한다.
export function useReportRetrospective(id: number) {
  const t = useTranslations("retrospective.reaction.toast");

  return useMutation({
    mutationFn: (body: ReportRequest) => reportRetrospective(id, body),
    onSuccess: () => toast.success(t("reported")),
    onError: (error) => {
      const status = getErrorStatus(error);
      if (status === 409) toast.error(t("alreadyReportedPost"));
      else if (status === 400 || status === 404)
        toast.error(t("reportPostInvalid"));
      else toast.error(t("reportError"));
    },
  });
}

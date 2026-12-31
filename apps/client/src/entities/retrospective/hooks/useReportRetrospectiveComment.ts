"use client";

import { useTranslations } from "next-intl";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { reportRetrospectiveComment } from "../api/retrospectiveEngagementApi";
import { getErrorStatus } from "../lib/getErrorStatus";
import type { ReportCommentRequest } from "../model/type";

interface ReportVariables extends ReportCommentRequest {
  commentId: number;
}

// 신고해도 댓글은 바로 숨겨지지 않는다 — 선생님이 확인해 숨기거나 삭제한다.
export function useReportRetrospectiveComment(id: number) {
  const t = useTranslations("retrospective.reaction.toast");

  return useMutation({
    mutationFn: ({ commentId, ...body }: ReportVariables) =>
      reportRetrospectiveComment(id, commentId, body),
    onSuccess: () => toast.success(t("reported")),
    onError: (error) => {
      const status = getErrorStatus(error);
      if (status === 409) toast.error(t("alreadyReported"));
      else if (status === 400) toast.error(t("reportInvalid"));
      else toast.error(t("reportError"));
    },
  });
}

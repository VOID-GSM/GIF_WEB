"use client";

import { useTranslations } from "next-intl";

import {
  getErrorStatus,
  useReportRetrospectiveComment,
} from "@/entities/retrospective";
import { ReportModal } from "@/features/retrospective-report";

interface CommentReportModalProps {
  retrospectiveId: number;
  commentId: number;
  onClose: () => void;
}

// 이미 신고한 댓글(409)도 다시 신고할 수 없으므로 모달을 닫는다.
export default function CommentReportModal({
  retrospectiveId,
  commentId,
  onClose,
}: CommentReportModalProps) {
  const t = useTranslations("retrospective.reaction.report");
  const report = useReportRetrospectiveComment(retrospectiveId);

  return (
    <ReportModal
      title={t("title")}
      description={t("description")}
      isPending={report.isPending}
      onSubmit={(body) =>
        report.mutate(
          { commentId, ...body },
          {
            onSuccess: onClose,
            onError: (error) => {
              if (getErrorStatus(error) === 409) onClose();
            },
          },
        )
      }
      onClose={onClose}
    />
  );
}

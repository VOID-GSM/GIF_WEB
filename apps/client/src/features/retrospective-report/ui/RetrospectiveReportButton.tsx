"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import {
  getErrorStatus,
  useReportRetrospective,
} from "@/entities/retrospective";

import ReportModal from "./ReportModal";

interface RetrospectiveReportButtonProps {
  retrospectiveId: number;
}

// 회고록 글 신고 — 남이 쓴 전체 공개 글에만 그린다 (본인 글·외부 사용자는 서버가 막는다).
export default function RetrospectiveReportButton({
  retrospectiveId,
}: RetrospectiveReportButtonProps) {
  const t = useTranslations("retrospective.reaction.report");
  const report = useReportRetrospective(retrospectiveId);
  const [isOpen, setIsOpen] = useState(false);

  const handleClose = () => setIsOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="shrink-0 cursor-pointer rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[12px] font-medium text-gray-500 transition-colors hover:border-red-300 hover:text-red-600"
      >
        {t("postButton")}
      </button>

      {isOpen && (
        <ReportModal
          title={t("postTitle")}
          description={t("postDescription")}
          isPending={report.isPending}
          onSubmit={(body) =>
            report.mutate(body, {
              onSuccess: handleClose,
              // 이미 신고했거나(409) 그사이 숨김·비공개·삭제된 글(404)은 다시 시도해도 신고할 수 없다
              onError: (error) => {
                const status = getErrorStatus(error);
                if (status === 409 || status === 404) handleClose();
              },
            })
          }
          onClose={handleClose}
        />
      )}
    </>
  );
}

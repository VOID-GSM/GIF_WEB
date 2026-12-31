"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { isAxiosError } from "axios";

import {
  COMMENT_REPORT_DETAIL_MAX_LENGTH,
  COMMENT_REPORT_REASONS,
  useReportRetrospectiveComment,
  type CommentReportReason,
} from "@/entities/retrospective";

interface CommentReportModalProps {
  retrospectiveId: number;
  commentId: number;
  onClose: () => void;
}

// 댓글 신고 — 사유를 고르고 자세한 내용(선택)을 적는다.
// 이미 신고한 댓글(409)도 다시 신고할 수 없으므로 모달을 닫는다.
export default function CommentReportModal({
  retrospectiveId,
  commentId,
  onClose,
}: CommentReportModalProps) {
  const t = useTranslations("retrospective.reaction.report");
  const report = useReportRetrospectiveComment(retrospectiveId);
  const [reason, setReason] = useState<CommentReportReason | null>(null);
  const [detail, setDetail] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason || report.isPending) return;
    report.mutate(
      { commentId, reason, detail },
      {
        onSuccess: onClose,
        onError: (error) => {
          if (isAxiosError(error) && error.response?.status === 409) onClose();
        },
      },
    );
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="comment-report-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="animate-modal-in flex w-full max-w-[420px] flex-col gap-4 rounded-[14px] bg-white p-5"
      >
        <div className="flex flex-col gap-1">
          <h2
            id="comment-report-title"
            className="text-[16px] font-semibold text-gray-900"
          >
            {t("title")}
          </h2>
          <p className="text-[13px] text-gray-500">{t("description")}</p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-[13px] font-semibold text-gray-700">
            {t("reasonLabel")}
          </legend>
          {COMMENT_REPORT_REASONS.map((value) => (
            <label
              key={value}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                reason === value
                  ? "border-yellow-600 bg-yellow-50 text-gray-900"
                  : "border-gray-200 text-gray-700 hover:bg-gray-100"
              }`}
            >
              <input
                type="radio"
                name="report-reason"
                value={value}
                checked={reason === value}
                onChange={() => setReason(value)}
                className="accent-yellow-600"
              />
              {t(`reason.${value}`)}
            </label>
          ))}
        </fieldset>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="comment-report-detail"
            className="text-[13px] font-semibold text-gray-700"
          >
            {t("detailLabel")}
          </label>
          <textarea
            id="comment-report-detail"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            maxLength={COMMENT_REPORT_DETAIL_MAX_LENGTH}
            rows={3}
            placeholder={t("detailPlaceholder")}
            className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-yellow-600"
          />
          <span className="self-end text-xs text-gray-500">
            {detail.length}/{COMMENT_REPORT_DETAIL_MAX_LENGTH}
          </span>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-gray-200 bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
          >
            {t("cancel")}
          </button>
          <button
            type="submit"
            disabled={!reason || report.isPending}
            className="cursor-pointer rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {report.isPending ? t("submitting") : t("submit")}
          </button>
        </div>
      </form>
    </div>
  );
}

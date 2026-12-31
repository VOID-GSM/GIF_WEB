"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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

  // 열려 있는 동안 뒤 화면이 스크롤되지 않게 한다.
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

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

  // 상세 본문(애니메이션 transform·stacking context) 안에서 그리면 사이드바가 덮이지 않고
  // 본문 기준으로 배치돼 치우치므로 body 로 띄운다. 사용자가 버튼을 눌러야 열리니 SSR 시점엔 그리지 않는다.
  return createPortal(
    <div
      className="animate-fade-in fixed inset-0 z-[200] flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="comment-report-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="animate-modal-in flex w-full max-w-[360px] flex-col gap-4 rounded-[14px] bg-white p-5"
      >
        <div className="flex flex-col gap-1">
          <h2
            id="comment-report-title"
            className="text-[15px] font-semibold text-gray-900"
          >
            {t("title")}
          </h2>
          <p className="text-[12px] leading-relaxed text-gray-500">
            {t("description")}
          </p>
        </div>

        {/* 사유는 칩으로 고른다 — 라디오 그룹이라 키보드 방향키로도 바꿀 수 있다 */}
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-[12px] font-semibold text-gray-700">
            {t("reasonLabel")}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {COMMENT_REPORT_REASONS.map((value) => (
              <label
                key={value}
                className={`cursor-pointer rounded-full border px-3 py-1 text-[12px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-yellow-600 ${
                  reason === value
                    ? "border-yellow-600 bg-yellow-50 text-gray-900"
                    : "border-gray-200 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={value}
                  checked={reason === value}
                  onChange={() => setReason(value)}
                  className="sr-only"
                />
                {t(`reason.${value}`)}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="comment-report-detail"
            className="text-[12px] font-semibold text-gray-700"
          >
            {t("detailLabel")}
          </label>
          <div className="flex flex-col rounded-[10px] border border-gray-200 px-3 py-2 transition-colors focus-within:border-yellow-600">
            <textarea
              id="comment-report-detail"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              maxLength={COMMENT_REPORT_DETAIL_MAX_LENGTH}
              rows={2}
              placeholder={t("detailPlaceholder")}
              className="w-full resize-none bg-transparent text-[13px] leading-relaxed text-gray-900 outline-none placeholder:text-gray-400"
            />
            <span className="self-end text-[11px] tabular-nums text-gray-400">
              {detail.length}/{COMMENT_REPORT_DETAIL_MAX_LENGTH}
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
          >
            {t("cancel")}
          </button>
          <button
            type="submit"
            disabled={!reason || report.isPending}
            className="cursor-pointer rounded-full bg-red-500 px-3.5 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {report.isPending ? t("submitting") : t("submit")}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}

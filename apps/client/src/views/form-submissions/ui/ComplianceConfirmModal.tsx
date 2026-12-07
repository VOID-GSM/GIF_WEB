"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

interface ComplianceConfirmModalProps {
  teamName: string;
  /** 변경 후 값 — true 면 준수로, false 면 미준수로 바꾼다 */
  nextComplied: boolean;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// 마감 준수 여부는 평가에 영향을 주므로 변경 전에 한 번 더 확인한다.
export default function ComplianceConfirmModal({
  teamName,
  nextComplied,
  isPending,
  onConfirm,
  onClose,
}: ComplianceConfirmModalProps) {
  const t = useTranslations("form.councilSubmissions.confirm");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="compliance-confirm-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in w-full max-w-[400px] rounded-[14px] bg-white p-5"
      >
        <h2
          id="compliance-confirm-title"
          className="text-[16px] font-semibold text-gray-900"
        >
          {t("title")}
        </h2>
        <p className="mt-3 text-sm text-gray-700">
          {t.rich("message", {
            team: teamName,
            status: nextComplied ? t("met") : t("notMet"),
            strong: (chunks) => (
              <strong className="font-semibold text-gray-900">{chunks}</strong>
            ),
          })}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-gray-200 bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            autoFocus
            disabled={isPending}
            onClick={onConfirm}
            className="cursor-pointer rounded-lg border border-yellow-600 bg-yellow-50 px-4 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-yellow-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? t("changing") : t("confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}

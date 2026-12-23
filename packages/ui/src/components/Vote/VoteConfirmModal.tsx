"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";

import type { AwardCandidate, AwardGrade, AwardType } from "@repo/lib";

interface VoteConfirmModalProps {
  type: AwardType;
  grade: AwardGrade;
  candidate: AwardCandidate;
  // 같은 상·학년에 이미 고른 팀이 있으면 변경 안내를 보여준다.
  previous?: AwardCandidate;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// 투표 확인 모달 — 카드를 눌러도 바로 저장하지 않고 한 번 더 확인한다.
export default function VoteConfirmModal({
  type,
  grade,
  candidate,
  previous,
  isPending,
  onConfirm,
  onClose,
}: VoteConfirmModalProps) {
  const t = useTranslations("vote.confirm");
  const tType = useTranslations("vote.type");
  const tGrade = useTranslations("grade");

  // 모달이 떠 있는 동안 뒤 배경(body)이 스크롤되지 않게 막는다.
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 px-4"
      onClick={() => !isPending && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="vote-confirm-title"
        className="flex w-full max-w-[340px] flex-col gap-6 rounded-[16px] bg-white px-6 py-7 shadow-new"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-col gap-2 text-center">
          <p className="text-[13px] font-medium text-gray-500">
            {tType(type)} · {tGrade("label", { grade })}
          </p>
          <p
            id="vote-confirm-title"
            className="text-base font-medium break-keep text-gray-900"
          >
            {t.rich("message", {
              name: candidate.name,
              strong: (chunks) => (
                <span className="text-lg font-bold">{chunks}</span>
              ),
            })}
          </p>
          {previous && (
            <p className="rounded-[10px] bg-yellow-50 px-3 py-2 text-[13px] break-keep text-gray-600">
              {t("change", { previous: previous.name })}
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="flex-1 cursor-pointer rounded-[10px] border border-yellow-600 bg-white py-2.5 text-sm font-medium text-gray-900 transition-colors hover:bg-yellow-50 disabled:opacity-50"
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 cursor-pointer rounded-[10px] bg-yellow-600 py-2.5 text-sm font-semibold text-gray-900 transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? t("pending") : previous ? t("submitChange") : t("submit")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

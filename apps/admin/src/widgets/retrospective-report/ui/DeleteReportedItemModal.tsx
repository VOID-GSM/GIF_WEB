"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface Props {
  title: string;
  description: string;
  /** 지울 대상 미리보기 */
  children: ReactNode;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// 삭제한 글·댓글은 신고 목록에서도 사라지므로 한 번 더 확인받는다.
// 본문 안에서 그리면 사이드바가 덮이지 않고 본문 기준으로 배치되므로 body 로 띄운다.
// (버튼을 눌러야 열리는 모달이라 SSR 시점에는 그리지 않는다)
export default function DeleteReportedItemModal({
  title,
  description,
  children,
  isPending,
  onConfirm,
  onClose,
}: Props) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isPending) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  // 열려 있는 동안 뒤 화면이 스크롤되지 않게 한다.
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 px-4"
      onClick={() => !isPending && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-reported-item-title"
        className="flex w-full max-w-[360px] flex-col gap-5 rounded-[16px] bg-white px-5 py-6 shadow-new sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-2">
          <p
            id="delete-reported-item-title"
            className="text-center text-base font-medium text-gray-900"
          >
            {title}
          </p>
          <p className="text-center text-sm font-medium text-gray-500">
            {description}
          </p>
          {/* line-clamp 를 안쪽 요소에 둬야 아래 여백에 다음 줄이 비쳐 보이지 않는다 */}
          <div className="mt-1 rounded-[10px] bg-gray-100 px-3 py-2 text-[13px] text-gray-600">
            <p className="line-clamp-3 break-words">{children}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="flex-1 cursor-pointer rounded-[10px] border border-yellow-600 bg-white py-2.5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100 disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 cursor-pointer rounded-[10px] bg-red-500 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? "삭제 중..." : "삭제하기"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

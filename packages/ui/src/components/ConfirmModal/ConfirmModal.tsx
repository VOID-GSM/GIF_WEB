"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

export interface ConfirmModalProps {
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel: string;
  /** 되돌릴 수 없는 작업(삭제 등)이면 danger — 확인 버튼이 빨간색이 된다 */
  tone?: "default" | "danger";
  /** 처리 중이면 버튼과 닫기를 모두 막는다 */
  isPending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

const CONFIRM_CLASS = {
  default: "bg-yellow-600 text-gray-900",
  danger: "bg-red-500 text-white",
} as const;

// window.confirm 대신 쓰는 공용 확인 모달.
// 문구는 앱마다 다국어 처리 방식이 달라 모두 props 로 받는다.
export default function ConfirmModal({
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = "default",
  isPending = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const id = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  // 열려 있는 동안 뒤 화면 스크롤을 막고, 닫히면 원래 누른 버튼으로 포커스를 돌려준다.
  useEffect(() => {
    const previousFocus = document.activeElement;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // 실수로 Enter 를 눌러도 실행되지 않도록 취소 버튼에 먼저 포커스를 둔다
    dialogRef.current?.querySelector("button")?.focus();
    return () => {
      document.body.style.overflow = originalOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isPending) onClose();
      if (e.key !== "Tab") return;

      // Tab 이 모달 밖으로 나가지 않게 버튼 사이에서만 돈다
      const buttons = Array.from(
        dialogRef.current?.querySelectorAll<HTMLButtonElement>(
          "button:not(:disabled)",
        ) ?? [],
      );
      e.preventDefault();
      if (buttons.length === 0) return;
      const current = buttons.findIndex((b) => b === document.activeElement);
      const next = current + (e.shiftKey ? -1 : 1);
      buttons[(next + buttons.length) % buttons.length].focus();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 p-4"
      onClick={() => !isPending && onClose()}
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-description` : undefined}
        className="flex max-h-full w-full max-w-[360px] flex-col gap-6 overflow-y-auto rounded-[16px] bg-white px-5 py-6 shadow-new sm:px-6 sm:py-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-2 text-center">
          <p
            id={`${id}-title`}
            className="text-base font-semibold break-keep wrap-anywhere text-gray-900"
          >
            {title}
          </p>
          {description && (
            <p
              id={`${id}-description`}
              className="text-sm leading-relaxed break-keep wrap-anywhere text-gray-500"
            >
              {description}
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="min-h-11 flex-1 cursor-pointer rounded-[10px] border border-gray-200 bg-white px-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className={`min-h-11 flex-1 cursor-pointer rounded-[10px] px-2 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600 disabled:cursor-not-allowed disabled:opacity-50 ${CONFIRM_CLASS[tone]}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

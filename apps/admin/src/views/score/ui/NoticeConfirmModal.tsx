"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatVotedAt } from "./voters/formatVotedAt";

const CONFIRM_WORD = "공지";

interface Props {
  isPending: boolean;
  /** 이미 공지된 적이 있으면 그 시각(덮어쓰기 경고용) */
  publishedAt: string | null;
  /** 심사 기간이 아직 진행 중이면 true */
  isVoteOpen: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// 공지는 되돌릴 수 없고 전원에게 알림이 나가므로, 무엇이 일어나는지 알리고 "공지"를 직접 입력해야 진행한다.
export default function NoticeConfirmModal({
  isPending,
  publishedAt,
  isVoteOpen,
  onConfirm,
  onClose,
}: Props) {
  const [typed, setTyped] = useState("");
  const canConfirm = typed.trim() === CONFIRM_WORD && !isPending;

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !isPending) onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isPending, onClose]);

  // 사이드바(z-[100]) 위에 뜨도록 body로 포털하고 z-[200]을 쓴다(AssignConfirmModal과 같은 방식).
  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 px-4"
      onClick={isPending ? undefined : onClose}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="notice-confirm-title"
        className="flex w-full max-w-[460px] flex-col gap-5 rounded-2xl bg-white px-6 py-6 shadow-lg sm:px-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-1.5">
          <h2
            id="notice-confirm-title"
            className="text-lg font-bold text-gray-900 dark:text-white"
          >
            정말 심사 결과를 공지할까요?
          </h2>
        </div>

        <ul className="flex list-disc flex-col gap-2 rounded-xl bg-gray-100 py-4 pr-4 pl-8 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
          <li>
            지금 득표 결과로 순위가 확정되어 <b>전체에게 공개</b>됩니다.
          </li>
          <li>
            <b>앱 푸시, 사이트 알림, 디스코드</b>로 공지 알림이 바로 나갑니다.
          </li>
          <li>공지한 뒤에는 취소할 수 없고, 보낸 알림은 회수할 수 없습니다.</li>
          {isVoteOpen && (
            <li className="font-semibold text-gray-900 dark:text-white">
              아직 심사 기간 중입니다. 공지 이후 들어온 표는 반영되지 않습니다.
            </li>
          )}
          {publishedAt && (
            <li className="font-semibold text-gray-900 dark:text-white">
              {formatVotedAt(publishedAt)}에 공지한 결과가 있습니다. 다시
              공지하면 지금 결과로 바뀌고 알림이 또 나갑니다.
            </li>
          )}
        </ul>

        <label className="flex flex-col gap-2 text-sm text-gray-700 dark:text-gray-200">
          <span>
            계속하려면{" "}
            <b className="text-gray-900 dark:text-white">{CONFIRM_WORD}</b>를
            입력하세요.
          </span>
          <input
            autoFocus
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && canConfirm) onConfirm();
            }}
            placeholder={CONFIRM_WORD}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-gray-900"
          />
        </label>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!canConfirm}
            className="rounded-xl bg-red-500 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            {isPending ? "공지 중..." : "전체 공지하기"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

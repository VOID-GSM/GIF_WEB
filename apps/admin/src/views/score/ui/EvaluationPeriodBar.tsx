"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import EvaluationDatePicker from "./EvaluationDatePicker";
import EvaluationTimePicker from "./EvaluationTimePicker";
import { formatKoreanDateTime, toLocalStartDate } from "./evaluationPeriod";

interface Props {
  isPending: boolean;
  /** 시간대 없는 "YYYY-MM-DDTHH:mm:00" */
  onConfirm: (startDate: string) => void;
  onCancel: () => void;
}

// MASTER 전용 순위 선정 시작일 입력 + 확인 모달.
// 마감은 서버에서 12월 29일 23:59:59로 고정이라 시작일만 받는다. 실제 호출은 부모가 한다.
export default function EvaluationPeriodBar({
  isPending,
  onConfirm,
  onCancel,
}: Props) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  function handleConfirm() {
    onConfirm(toLocalStartDate(date, time));
    setShowConfirm(false);
  }

  return (
    <>
      <div className="flex w-full flex-col gap-4 rounded-2xl border border-yellow-600 bg-yellow-50 px-4 py-4 sm:flex-row sm:items-center">
        <span className="shrink-0 text-xs font-semibold text-yellow-800">
          순위 선정 시작일
        </span>

        <div className="flex flex-1 flex-wrap items-center justify-center gap-4">
          <div className="flex-1 min-w-[140px]">
            <EvaluationDatePicker value={date} onChange={setDate} />
          </div>
          <div className="flex-1 min-w-[110px]">
            <EvaluationTimePicker value={time} onChange={setTime} />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="py-[6px] px-[12px] rounded-[8px] text-[12px] font-medium border border-gray-300 text-gray-600 bg-white hover:bg-gray-100 cursor-pointer transition-colors"
            >
              닫기
            </button>
            <button
              type="button"
              disabled={!date || !time || isPending}
              onClick={() => setShowConfirm(true)}
              className="py-[6px] px-[16px] rounded-[8px] text-[12px] font-semibold bg-yellow-600 hover:bg-yellow-700 text-black cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isPending ? "설정 중..." : "설정"}
            </button>
          </div>
        </div>

        <span className="w-full text-[11px] text-yellow-700/80 sm:w-auto sm:ml-auto">
          마감은 12월 29일 23:59로 고정됩니다.
        </span>
      </div>

      {showConfirm &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 px-4"
            onClick={() => setShowConfirm(false)}
          >
            <div
              className="bg-white rounded-2xl shadow-lg px-8 py-7 flex flex-col gap-5 w-[320px] sm:w-[360px]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col gap-1.5">
                <p className="text-base font-semibold text-gray-900">
                  순위 선정 시작일을 바꾸시겠습니까?
                </p>
                <p className="text-sm text-gray-500">
                  <span className="font-semibold">
                    {formatKoreanDateTime(date, time)}
                  </span>
                  부터 선생님들이 순위를 저장할 수 있습니다.
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium border border-gray-300 text-gray-600 hover:bg-gray-100 cursor-pointer transition-colors dark:hover:bg-gray-800"
                >
                  취소
                </button>
                <button
                  onClick={handleConfirm}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-yellow-600 hover:bg-yellow-700 cursor-pointer transition-colors"
                >
                  설정
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

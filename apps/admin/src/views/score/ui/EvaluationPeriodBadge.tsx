"use client";

import { useEffect, useRef, useState } from "react";
import type { ScorePeriodResponse } from "@/entities/score";
import { formatPeriodDateTime } from "./evaluationPeriod";

interface Props {
  period?: ScorePeriodResponse;
  isLoading: boolean;
  /** 조회 실패 시 HTTP 상태 코드(있으면 안내 문구에 함께 보여 원인 파악을 돕는다) */
  errorStatus?: number;
  isError: boolean;
  /** MASTER에게만 넘긴다. 있으면 팝오버에 "시작일 변경" 버튼이 보인다. */
  onEdit?: () => void;
}

export default function EvaluationPeriodBadge({
  period,
  isLoading,
  isError,
  errorStatus,
  onEdit,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node))
        setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const statusLabel = isLoading
    ? "심사 기간 확인 중"
    : isError || !period
      ? "심사 기간 확인 실패"
      : period.isOpen
        ? "심사 진행 중"
        : "심사 기간 아님";
  // gray-50 토큰은 중간 회색(#939393)이라 배경으로 쓰면 글자가 묻힌다. gray-100을 쓴다.
  // 배지는 무채색으로 두고 상태는 점 색으로만 알린다.
  const tone = "border-gray-200 bg-white text-gray-700 dark:text-gray-200";
  const dot = period?.isOpen
    ? "bg-[#7ddc1e]"
    : isError
      ? "bg-[#ffa425]"
      : "bg-gray-400";

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer ${tone}`}
      >
        <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden />
        {statusLabel}
      </button>

      {isOpen && (
        <div className="absolute top-[calc(100%+6px)] left-0 sm:left-auto sm:right-0 z-20 w-[260px] rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-new">
          {period ? (
            <>
              <p className="text-[10px] text-gray-400">
                순위 선정 기간{period.isDefault ? " (기본값)" : ""}
              </p>
              <p className="text-[13px] font-medium text-gray-800">
                {formatPeriodDateTime(period.startDate)}
                <br />~ {formatPeriodDateTime(period.endDate)}
              </p>
            </>
          ) : (
            <p className="text-[13px] font-medium text-gray-800">
              기간 정보를 불러오지 못했습니다
              {errorStatus ? ` (${errorStatus})` : ""}.
              <br />
              <span className="text-[12px] font-normal text-gray-600">
                저장할 때 서버가 기간을 다시 확인합니다.
              </span>
            </p>
          )}
          <p className="pt-2 text-[12px] text-gray-600">
            기간 안에서만 순위를 저장·수정할 수 있습니다.
          </p>
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onEdit();
              }}
              className="mt-2 w-full rounded-lg border border-gray-200 py-1.5 text-[12px] font-semibold text-gray-700 cursor-pointer hover:bg-gray-100 dark:text-gray-200"
            >
              시작일 변경
            </button>
          )}
        </div>
      )}
    </div>
  );
}

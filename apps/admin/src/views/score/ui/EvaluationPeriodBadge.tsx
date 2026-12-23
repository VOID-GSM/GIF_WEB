"use client";

import { useEffect, useRef, useState } from "react";
import type { ScorePeriodResponse } from "@/entities/score";
import { formatPeriodDateTime } from "./evaluationPeriod";

interface Props {
  period?: ScorePeriodResponse;
  isLoading: boolean;
  /** MASTER에게만 넘긴다. 있으면 팝오버에 "시작일 변경" 버튼이 보인다. */
  onEdit?: () => void;
}

export default function EvaluationPeriodBadge({ period, isLoading, onEdit }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const statusLabel = isLoading ? "확인 중" : !period ? "알 수 없음" : period.isOpen ? "진행 중" : "기간 아님";
  const tone = period?.isOpen
    ? "border-green-500 text-green-700 bg-green-50"
    : "border-gray-300 text-gray-500 bg-gray-50";

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex items-center gap-1.5 py-[6.5px] px-[10px] rounded-[8px] text-[12px] font-medium border cursor-pointer ${tone}`}
      >
        심사 기간 · {statusLabel}
      </button>

      {isOpen && (
        <div className="absolute top-[calc(100%+6px)] left-0 z-20 w-[260px] rounded-[8px] border border-gray-200 bg-white px-3 py-2 shadow-new">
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
            <p className="text-[13px] font-medium text-gray-800">기간 정보를 불러오지 못했습니다.</p>
          )}
          <p className="pt-2 text-[12px] text-gray-500">기간 안에서만 순위를 저장·수정할 수 있습니다.</p>
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onEdit();
              }}
              className="mt-2 w-full rounded-[8px] border border-yellow-600 bg-yellow-50 py-1.5 text-[12px] font-semibold text-yellow-800 cursor-pointer hover:bg-yellow-100"
            >
              시작일 변경
            </button>
          )}
        </div>
      )}
    </div>
  );
}

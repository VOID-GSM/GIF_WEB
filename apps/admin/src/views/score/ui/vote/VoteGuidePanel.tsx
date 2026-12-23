"use client";

import { useState } from "react";
import { VOTE_GUIDE_IMAGE_SRC } from "./constants";

// 담당 선생님이 준 심사 관점 안내 이미지를 펼쳐 볼 수 있게 한다.
export default function VoteGuidePanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div className="rounded-xl border border-gray-200">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-gray-800 cursor-pointer"
      >
        심사 안내 보기
        <span className={`text-xs text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}>▼</span>
      </button>
      {isOpen && (
        <div className="border-t border-gray-100 p-3">
          {hasError ? (
            <p className="py-6 text-center text-sm text-gray-400">심사 안내 이미지를 불러오지 못했습니다.</p>
          ) : (
            // 정적 안내 이미지라 원본 비율 그대로 보여준다(next/image는 크기 지정이 필요해 쓰지 않음).
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={VOTE_GUIDE_IMAGE_SRC}
              alt="심사 관점 안내"
              onError={() => setHasError(true)}
              className="mx-auto h-auto max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
            />
          )}
        </div>
      )}
    </div>
  );
}

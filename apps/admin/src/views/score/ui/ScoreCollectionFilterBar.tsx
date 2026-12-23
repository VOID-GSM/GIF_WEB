"use client";

import type { VoteGrade } from "@/entities/score";
import GradeDropdown from "./GradeDropdown";

interface Props {
  grade: VoteGrade;
  onGradeChange: (grade: VoteGrade) => void;
  canNotice: boolean;
  isNoticing: boolean;
  onNotice: () => void;
}

export default function ScoreCollectionFilterBar({
  grade,
  onGradeChange,
  canNotice,
  isNoticing,
  onNotice,
}: Props) {
  return (
    <div className="flex items-center justify-between mb-4 sm:mb-5">
      <GradeDropdown grade={grade} onGradeChange={onGradeChange} />
      {canNotice && (
        <button
          type="button"
          disabled={isNoticing}
          onClick={onNotice}
          className="py-[6.5px] px-[20px] rounded-[8px] text-[12px] bg-yellow-600 hover:bg-yellow-700 text-black font-semibold cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isNoticing ? "공지 중..." : "공지하기"}
        </button>
      )}
    </div>
  );
}

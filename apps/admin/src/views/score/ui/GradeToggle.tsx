"use client";

import { GradeSelector } from "@repo/ui";

import type { VoteGrade } from "@/entities/score";

interface Props {
  grade: VoteGrade;
  onGradeChange: (grade: VoteGrade) => void;
  /** 넘기면 학년 옆에 투표 완료 여부를 보여준다(순위 투표 탭). */
  doneGrades?: VoteGrade[];
}

// 심사 화면 학년 필터 — 투표 화면과 같은 GradeSelector에 투표 완료 여부만 덧붙인다.
export default function GradeToggle({ grade, onGradeChange, doneGrades }: Props) {
  return (
    <GradeSelector
      size="sm"
      grade={grade}
      onGradeChange={onGradeChange}
      renderBadge={
        doneGrades &&
        ((g) => {
          const done = doneGrades.includes(g);
          return (
            <span
              className={`text-[11px] font-medium ${
                // 선택된 학년은 노란 배경이라 버튼 글자색을 그대로 옅게 쓴다.
                g === grade
                  ? "opacity-70"
                  : done
                    ? "text-gray-500"
                    : "text-yellow-800 dark:text-yellow-400"
              }`}
            >
              {done ? "완료" : "미투표"}
            </span>
          );
        })
      }
    />
  );
}

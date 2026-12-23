"use client";

import { useGetMyInfo } from "@/entities/mypage";
import { useStoredGrade } from "@/entities/project";
import { useGetScoreVoteResult, useScoreNotice } from "@/entities/score";
import ScoreTabNav from "./ScoreTabNav";
import ScoreCollectionFilterBar from "./ScoreCollectionFilterBar";
import ScoreCollectionTable from "./ScoreCollectionTable";
import { SCORE_GRADE_STORAGE_KEY } from "./vote/constants";

// "득표 집계" 탭 — 학년별 순위 투표 결과(5·3·1점 합산)
export default function ScoreView() {
  const { grade: storedGrade, setGrade } = useStoredGrade(SCORE_GRADE_STORAGE_KEY);
  const grade = storedGrade ?? 1;

  const { mutate: noticeScore, isPending: isNoticing } = useScoreNotice();
  const { data: myInfo } = useGetMyInfo();
  const canNotice = myInfo?.adminRole === "MASTER";

  const { data: rows = [], isLoading, isError } = useGetScoreVoteResult(grade);

  return (
    <div className="min-h-dvh bg-background flex flex-col items-center justify-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-4xl flex flex-col gap-5">
        <ScoreTabNav />
        <div className="w-full flex flex-col sm:max-h-[600px] bg-white rounded-2xl border border-gray-200 shadow-new p-4 sm:p-7 md:p-10">
          <ScoreCollectionFilterBar
            grade={grade}
            onGradeChange={setGrade}
            canNotice={canNotice}
            isNoticing={isNoticing}
            onNotice={() => noticeScore()}
          />
          <ScoreCollectionTable isLoading={isLoading || storedGrade === null} isError={isError} rows={rows} />
          <p className="mt-2 text-xs text-gray-400">
            총점 = 1등 표 × 5 + 2등 표 × 3 + 3등 표 × 1. 총점 → 1등 표 수 → 2등 표 수 순으로 순위를 정합니다.
            <br />
            셋 다 같으면 공동 순위로 표시하며, 최종 순위는 전문교육부가 협의해 결정합니다.
          </p>
        </div>
      </div>
    </div>
  );
}

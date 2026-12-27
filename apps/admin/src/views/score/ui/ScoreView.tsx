"use client";

import { useMemo, useState } from "react";
import { useGetMyInfo } from "@/entities/mypage";
import { useGetFilteredProjects, useStoredGrade } from "@/entities/project";
import {
  useGetScoreNotice,
  useGetScorePeriod,
  useGetScoreVoteResult,
  useScoreNotice,
  type VoteGrade,
} from "@/entities/score";
import ScorePageLayout from "./ScorePageLayout";
import ScoreCard from "./ScoreCard";
import GradeToggle from "./GradeToggle";
import ScoreCollectionTable from "./ScoreCollectionTable";
import NoticeConfirmModal from "./NoticeConfirmModal";
import { formatVotedAt } from "./voters/formatVotedAt";
import { SCORE_GRADE_STORAGE_KEY } from "./vote/constants";
import { canViewScoreResults } from "./permissions";

// "득표 집계" 탭 — 학년별 순위 투표 결과(5·3·1점 합산)
export default function ScoreView() {
  const { grade: storedGrade, setGrade } = useStoredGrade(
    SCORE_GRADE_STORAGE_KEY,
  );
  const grade: VoteGrade = storedGrade ?? 1;
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const { data: myInfo, isLoading: isMyInfoLoading } = useGetMyInfo();
  // 득표 집계는 아이디어 페스티벌 담당(MASTER)만 보고, 공지도 MASTER만 한다.
  const canView = canViewScoreResults(myInfo);
  const canNotice = canView;

  const { mutate: noticeScore, isPending: isNoticing } = useScoreNotice();
  const { data: notice } = useGetScoreNotice();
  const { data: period } = useGetScorePeriod("VOTE");
  const {
    data: rows = [],
    isLoading,
    isError,
  } = useGetScoreVoteResult(grade, canView);
  const { data: projects = [] } = useGetFilteredProjects(
    grade,
    canView && storedGrade !== null,
  );
  const projectById = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects],
  );

  const publishedAt = notice?.isPublished ? notice.publishedAt : null;

  function handleNotice() {
    noticeScore(undefined, { onSuccess: () => setIsConfirmOpen(false) });
  }

  return (
    <ScorePageLayout
      description="선생님들의 1·2·3순위 표를 합산한 실시간 결과입니다. 공지하기 전까지 학생에게는 보이지 않습니다."
      actions={
        canView && (
          <>
            <span
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${"border-gray-200 bg-white text-gray-700 dark:text-gray-200"}`}
            >
              <span
                className={`h-2 w-2 rounded-full ${publishedAt ? "bg-[#7ddc1e]" : "bg-gray-400"}`}
                aria-hidden
              />
              {publishedAt
                ? `${formatVotedAt(publishedAt)} 공지됨`
                : "아직 공지 전"}
            </span>
            {canNotice && (
              <button
                type="button"
                disabled={isNoticing}
                onClick={() => setIsConfirmOpen(true)}
                className="rounded-xl bg-yellow-600 px-5 py-2 text-sm font-bold text-black transition-colors hover:bg-yellow-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {isNoticing
                  ? "공지 중..."
                  : publishedAt
                    ? "다시 공지하기"
                    : "결과 공지하기"}
              </button>
            )}
          </>
        )
      }
    >
      {isMyInfoLoading ? (
        <p className="py-14 text-center text-sm text-gray-400">
          불러오는 중...
        </p>
      ) : !canView ? (
        <ScoreCard>
          <p className="py-10 text-center text-sm text-gray-500">
            득표 집계는 아이디어 페스티벌 담당 선생님만 볼 수 있습니다.
          </p>
        </ScoreCard>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <GradeToggle grade={grade} onGradeChange={setGrade} />
            {!isLoading && !isError && (
              <p className="text-sm tabular-nums text-gray-500">{grade}학년 {rows.length}팀</p>
            )}
          </div>

          <ScoreCard className="!p-0 overflow-hidden">
            <ScoreCollectionTable
              isLoading={isLoading || storedGrade === null}
              isError={isError}
              rows={rows}
              projectById={projectById}
            />
          </ScoreCard>

          <p className="text-xs leading-relaxed text-gray-500">
            총점은 1순위 표 5점, 2순위 표 3점, 3순위 표 1점을 더한 값입니다. 총점이 같으면 1순위 표, 2순위 표가 많은 팀이 앞서고, 셋 다 같으면 공동 순위로 두고 전문교육부가 협의해 정합니다. 팀을 누르면 계산을 볼 수 있습니다.
          </p>
        </>
      )}

      {isConfirmOpen && (
        <NoticeConfirmModal
          isPending={isNoticing}
          publishedAt={publishedAt}
          isVoteOpen={!!period?.isOpen}
          onConfirm={handleNotice}
          onClose={() => setIsConfirmOpen(false)}
        />
      )}
    </ScorePageLayout>
  );
}

"use client";

import { useState } from "react";
import { GradeSelector, PillToggle } from "@repo/ui";

import {
  AWARD_TYPES,
  getApiErrorCode,
  useGetAwardResult,
  type AwardGrade,
  type AwardResult,
  type AwardResultEntry,
  type AwardType,
} from "@/entities/award";
import { useGetMyInfo } from "@/entities/mypage";

import { canViewAwardResult } from "./permissions";
import VotePageLayout from "./VotePageLayout";

const AWARD_TYPE_LABEL: Record<AwardType, string> = {
  POPULAR: "인기상",
  WORST: "워스트상",
};

const AWARD_TYPE_OPTIONS = AWARD_TYPES.map((type) => ({
  value: type,
  label: AWARD_TYPE_LABEL[type],
}));

// 상별·학년별 득표 결과 (아이디어 페스티벌 담당). 투표 기간 중에도 실시간으로 볼 수 있다.
export default function VoteResultView() {
  const { data: myInfo, isPending: isMyInfoPending } = useGetMyInfo();
  const [type, setType] = useState<AwardType>("POPULAR");
  const [grade, setGrade] = useState<AwardGrade>(1);

  return (
    <VotePageLayout>
      {isMyInfoPending ? (
        <p className="text-gray-500">불러오는 중...</p>
      ) : !canViewAwardResult(myInfo) ? (
        <p className="pt-20 text-center text-gray-500">
          투표 결과는 아이디어 페스티벌 담당 선생님만 볼 수 있습니다.
        </p>
      ) : (
        <div className="flex w-full flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <GradeSelector size="sm" grade={grade} onGradeChange={setGrade} />
            <PillToggle
              size="sm"
              aria-label="상 종류"
              value={type}
              options={AWARD_TYPE_OPTIONS}
              onChange={setType}
            />
          </div>

          <ResultBoard type={type} grade={grade} />
        </div>
      )}
    </VotePageLayout>
  );
}

function ResultBoard({ type, grade }: { type: AwardType; grade: AwardGrade }) {
  const { data, isPending, isError, error } = useGetAwardResult(type, grade);

  if (isPending) return <p className="text-gray-500">불러오는 중...</p>;
  if (isError) {
    return (
      <p className="pt-20 text-center text-gray-500">
        {getApiErrorCode(error) === "RESULT_FORBIDDEN"
          ? "투표 결과는 아이디어 페스티벌 담당 선생님만 볼 수 있습니다."
          : "투표 결과를 불러오지 못했습니다."}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ResultSummary result={data} />
      {data.entries.length === 0 ? (
        <p className="pt-16 text-center text-gray-500">
          이 학년에는 후보 팀이 없습니다.
        </p>
      ) : (
        <ResultTable result={data} />
      )}
    </div>
  );
}

// 이미 확정한 수상팀에는 제외가 적용되지 않으므로 수상 표시를 우선한다.
const isExcluded = (entry: AwardResultEntry) =>
  !!entry.isExcludedByJudging && !entry.isWinner;

function ResultSummary({ result }: { result: AwardResult }) {
  const winners = result.entries.filter((entry) => entry.isWinner);
  const isCoWinner = winners.length > 1;
  const excluded = result.entries.filter(isExcluded);
  // decidedByJudging은 지금 순위로 계산한 값이라, 확정한 수상팀이 지금 순위의 1위와 다르면
  // 그 팀이 뽑힌 이유가 아니다. entries는 순위 순이라 첫 대상 팀이 지금의 1위다.
  const currentTop = result.entries.find(
    (entry) => !entry.isExcludedByJudging && entry.voteCount > 0,
  );
  const isDecidedByJudging =
    result.decidedByJudging &&
    winners.length > 0 &&
    winners.every(
      (winner) =>
        !winner.isExcludedByJudging && winner.rank === currentTop?.rank,
    );
  const hasNoEligibleVotes =
    excluded.length > 0 &&
    // 확정한 수상팀이 삭제되거나 학년이 바뀌면 entries에서 빠지므로 ID 목록으로 확인한다.
    result.winnerProjectIds.length === 0 &&
    result.totalVotes > 0 &&
    result.entries.every((entry) => isExcluded(entry) || entry.voteCount === 0);

  return (
    <div className="flex flex-col gap-2 rounded-[12px] bg-white px-5 py-4 shadow-new">
      <p className="text-[15px] text-gray-700">
        총 <span className="font-semibold text-gray-900">{result.totalVotes}</span>표
        {winners.length > 0 && (
          <>
            {" · "}수상팀{" "}
            <span className="font-semibold text-gray-900">
              {winners.map((winner) => winner.teamName).join(", ")}
            </span>
          </>
        )}
      </p>
      {result.totalVotes === 0 && (
        <p className="text-[13px] text-gray-500">아직 투표가 없습니다.</p>
      )}
      {excluded.length > 0 && (
        <p className="text-[13px] text-gray-600">
          심사 1·2·3등 팀({excluded.map((entry) => entry.teamName).join(", ")})은
          인기상 대상에서 제외됩니다.
        </p>
      )}
      {hasNoEligibleVotes && (
        <p className="text-[13px] text-gray-600">
          제외된 팀 외에 득표한 팀이 없어 수상팀이 없습니다.
        </p>
      )}
      {isDecidedByJudging && (
        <p className="text-[13px] text-gray-600">
          {excluded.length > 0 && "제외된 팀을 뺀 "}최다 득표가 동점이라 선생님 심사 결과(총점 → 1등 표 → 2등 표)로
          수상팀을 정했습니다.
        </p>
      )}
      {isCoWinner && (
        <p className="text-[13px] text-gray-600">
          {result.type === "POPULAR"
            ? "득표와 선생님 심사 결과까지 모두 같아 공동 수상입니다."
            : "최다 득표가 동점이라 모두 수상합니다."}
        </p>
      )}
    </div>
  );
}

function ResultTable({ result }: { result: AwardResult }) {
  // 인기상 동점을 심사로 가렸을 때만 심사 점수 열을 보여준다.
  const showJudging = result.type === "POPULAR" && result.decidedByJudging;

  return (
    <div className="overflow-x-auto rounded-[12px] bg-white shadow-new">
      <table className="w-full min-w-[560px] text-left text-[14px]">
        <thead className="border-b border-gray-100 text-[13px] text-gray-500">
          <tr>
            <th className="px-4 py-3 font-medium">순위</th>
            <th className="px-4 py-3 font-medium">프로젝트</th>
            <th className="px-4 py-3 font-medium">득표</th>
            <th className="w-[30%] px-4 py-3 font-medium">득표율</th>
            {showJudging && (
              <th className="px-4 py-3 font-medium">심사 (총점 / 1등 / 2등)</th>
            )}
          </tr>
        </thead>
        <tbody>
          {result.entries.map((entry) => (
            <ResultRow
              key={entry.projectId}
              entry={entry}
              showJudging={showJudging}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ResultRow({
  entry,
  showJudging,
}: {
  entry: AwardResultEntry;
  showJudging: boolean;
}) {
  return (
    <tr
      className={`border-b border-gray-100 last:border-b-0 ${
        entry.isWinner ? "bg-yellow-50" : ""
      }`}
    >
      {/* 순위는 서버 값 그대로 두되, 수상과 무관한 제외 팀은 흐리게 표시한다. */}
      <td
        className={`px-4 py-3 font-semibold ${
          isExcluded(entry) ? "text-gray-400" : "text-gray-900"
        }`}
      >
        {entry.rank}
        {entry.isTied && (
          <span className={`ml-1 text-[12px] font-medium ${
              isExcluded(entry) ? "text-gray-400" : "text-gray-500"
            }`}>(동점)</span>
        )}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold text-gray-900">{entry.name}</p>
            <p className="truncate text-[12px] text-gray-500">{entry.teamName}</p>
          </div>
          {entry.isWinner && (
            <span className="shrink-0 rounded-full bg-yellow-600 px-2 py-0.5 text-[12px] font-semibold text-gray-900">
              수상
            </span>
          )}
          {isExcluded(entry) && (
            <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[12px] font-medium text-gray-600">
              심사 수상 제외
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-3 text-gray-900">{entry.voteCount}표</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-yellow-600"
              style={{ width: `${Math.min(entry.voteRate, 100)}%` }}
            />
          </div>
          <span className="w-[48px] shrink-0 text-right text-gray-700">
            {entry.voteRate.toFixed(1)}%
          </span>
        </div>
      </td>
      {showJudging && (
        <td className="px-4 py-3 text-gray-700">
          {entry.judgingTotalScore ?? "-"} / {entry.judgingFirstCount ?? "-"} /{" "}
          {entry.judgingSecondCount ?? "-"}
        </td>
      )}
    </tr>
  );
}

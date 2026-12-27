"use client";

import { useState } from "react";
import { GradeSelector } from "@repo/ui";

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
import VoteTabNav from "./VoteTabNav";

const AWARD_TYPE_LABEL: Record<AwardType, string> = {
  POPULAR: "인기상",
  WORST: "워스트상",
};

// 상별·학년별 득표 결과 (아이디어 페스티벌 담당). 투표 기간 중에도 실시간으로 볼 수 있다.
export default function VoteResultView() {
  const { data: myInfo, isPending: isMyInfoPending } = useGetMyInfo();
  const [type, setType] = useState<AwardType>("POPULAR");
  const [grade, setGrade] = useState<AwardGrade>(1);

  return (
    <div className="flex min-h-dvh flex-col gap-8 bg-background px-4 py-10 sm:px-10">
      <VoteTabNav />

      {isMyInfoPending ? (
        <p className="text-gray-500">불러오는 중...</p>
      ) : !canViewAwardResult(myInfo) ? (
        <p className="pt-20 text-center text-gray-500">
          투표 결과는 아이디어 페스티벌 담당 선생님만 볼 수 있습니다.
        </p>
      ) : (
        <div className="flex w-full max-w-[1000px] flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div role="tablist" aria-label="상 종류" className="flex gap-2">
              {AWARD_TYPES.map((awardType) => (
                <button
                  key={awardType}
                  type="button"
                  role="tab"
                  aria-selected={awardType === type}
                  onClick={() => setType(awardType)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-[15px] font-semibold transition-colors ${
                    awardType === type
                      ? "border-yellow-400 bg-yellow-50 text-gray-900"
                      : "border-gray-200 bg-white text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {AWARD_TYPE_LABEL[awardType]}
                </button>
              ))}
            </div>
            <GradeSelector grade={grade} onGradeChange={setGrade} />
          </div>

          <ResultBoard type={type} grade={grade} />
        </div>
      )}
    </div>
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

function ResultSummary({ result }: { result: AwardResult }) {
  const winners = result.entries.filter((entry) => entry.isWinner);
  const isCoWinner = winners.length > 1;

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
      {result.decidedByJudging && (
        <p className="text-[13px] text-gray-600">
          최다 득표가 동점이라 선생님 심사 결과(총점 → 1등 표 → 2등 표)로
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
      <td className="px-4 py-3 font-semibold text-gray-900">
        {entry.rank}
        {entry.isTied && (
          <span className="ml-1 text-[12px] font-medium text-gray-500">(동점)</span>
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

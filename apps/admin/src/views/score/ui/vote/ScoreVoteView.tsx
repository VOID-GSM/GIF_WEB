"use client";

import { useMemo, useState } from "react";
import { useGetMyInfo } from "@/entities/mypage";
import { useGetFilteredProjects, useStoredGrade } from "@/entities/project";
import {
  getApiErrorStatus,
  useGetScorePeriod,
  useGetScoreVote,
  usePutScoreVote,
  useSetScorePeriod,
  type VoteGrade,
} from "@/entities/score";
import TeamFilter from "@/features/team-filter/ui/TeamFilter";
import { PRIVILEGED_ADMIN_EMAIL } from "@/shared/constants";
import { matchesTeamQuery } from "@/shared/utils";
import ScoreTabNav from "../ScoreTabNav";
import GradeDropdown from "../GradeDropdown";
import EvaluationPeriodBadge from "../EvaluationPeriodBadge";
import EvaluationPeriodBar from "../EvaluationPeriodBar";
import { SCORE_GRADE_STORAGE_KEY } from "./constants";
import { UNSAVED_MESSAGE, useUnsavedChangesGuard } from "./useUnsavedChangesGuard";
import { useVoteDraft } from "./useVoteDraft";
import VoteGuidePanel from "./VoteGuidePanel";
import VoteSlotBoard from "./VoteSlotBoard";
import VoteTeamList from "./VoteTeamList";

// "순위 선정" 탭 — 선생님이 학년마다 1·2·3등 팀을 하나씩 고른다(1등 5점 · 2등 3점 · 3등 1점).
export default function ScoreVoteView() {
  const { grade: storedGrade, setGrade } = useStoredGrade(SCORE_GRADE_STORAGE_KEY);
  const grade: VoteGrade = storedGrade ?? 1;
  const [teamQuery, setTeamQuery] = useState("");
  const [isEditingPeriod, setIsEditingPeriod] = useState(false);

  const { data: myInfo, isLoading: isMyInfoLoading } = useGetMyInfo();
  // VOID 계정·역할 없는 관리자는 서버가 403을 주므로 조회도 하지 않는다.
  const isPrivilegedAdmin = myInfo?.email === PRIVILEGED_ADMIN_EMAIL;
  const canVote = !!myInfo?.adminRole && !isPrivilegedAdmin;
  const isMaster = myInfo?.adminRole === "MASTER";

  const {
    data: period,
    isLoading: isPeriodLoading,
    isError: isPeriodError,
    error: periodError,
  } = useGetScorePeriod("VOTE");
  const { mutate: setScorePeriod, isPending: isSettingPeriod } = useSetScorePeriod();

  const { data: projects = [], isLoading: isProjectsLoading } = useGetFilteredProjects(grade, storedGrade !== null);
  const { data: savedVote, isLoading: isVoteLoading, isError: isVoteError } = useGetScoreVote(grade, canVote);
  const { mutate: saveVote, isPending: isSaving } = usePutScoreVote();

  const { picks, isDirty, pickedCount, assign, clear, reset } = useVoteDraft(grade, savedVote);
  useUnsavedChangesGuard(isDirty);

  // 기간을 못 불러왔을 때는 막지 않는다. 저장 시 서버가 기간을 검증하고 사유를 돌려준다.
  const isClosed = !!period && !period.isOpen;
  const readOnly = !canVote || isClosed || isPeriodLoading || isSaving;

  const sortedTeams = useMemo(
    () => [...projects].sort((a, b) => a.teamName.localeCompare(b.teamName)),
    [projects],
  );
  const teamNameById = useMemo(() => new Map(projects.map((p) => [p.id, p.teamName])), [projects]);
  const visibleTeams = sortedTeams.filter((t) => matchesTeamQuery(t.teamName, teamQuery));

  // 팀이 3개보다 적은 학년이면 있는 팀 수만큼만 고르면 된다. 전부 비우면 투표 철회.
  const requiredCount = Math.min(3, projects.length);
  const isComplete = pickedCount === requiredCount;
  const canSave = !readOnly && isDirty && (isComplete || pickedCount === 0);

  function handleGradeChange(next: VoteGrade) {
    if (next === grade) return;
    if (isDirty && !window.confirm(UNSAVED_MESSAGE)) return;
    reset();
    setTeamQuery("");
    setGrade(next);
  }

  function handleSave() {
    if (pickedCount === 0 && !window.confirm(`${grade}학년 순위 선정을 모두 취소하시겠습니까?`)) return;
    saveVote({ grade, ...picks }, { onSuccess: reset });
  }

  function handlePeriodConfirm(startDate: string) {
    setScorePeriod({ category: "VOTE", startDate }, { onSuccess: () => setIsEditingPeriod(false) });
  }

  function renderNotice() {
    if (isMyInfoLoading || isPeriodLoading) return null;
    if (!canVote) return "순위를 선정할 권한이 없는 계정입니다. 결과는 득표 집계 탭에서 볼 수 있습니다.";
    if (isPeriodError) return "심사 기간 정보를 불러오지 못했습니다. 저장하면 서버가 기간을 확인합니다.";
    if (isClosed) return "지금은 심사 기간이 아니라 순위를 저장할 수 없습니다.";
    return null;
  }

  function renderBody() {
    if (storedGrade === null || isProjectsLoading || isMyInfoLoading || (canVote && isVoteLoading)) {
      return <p className="py-10 text-center text-gray-400">불러오는 중...</p>;
    }
    if (canVote && isVoteError) {
      return <p className="py-10 text-center text-sm text-red-400">내 순위 선정을 불러오지 못했습니다.</p>;
    }
    return <VoteTeamList teams={visibleTeams} picks={picks} readOnly={readOnly} onAssign={assign} />;
  }

  const notice = renderNotice();

  return (
    <div className="min-h-dvh bg-background flex flex-col items-center justify-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-4xl flex flex-col gap-5">
        <ScoreTabNav />
        <div className="w-full flex flex-col gap-4 bg-white rounded-2xl border border-gray-200 shadow-new p-4 sm:p-7 md:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <GradeDropdown grade={grade} onGradeChange={handleGradeChange} />
            <TeamFilter
              teamNames={sortedTeams.map((t) => t.teamName)}
              value={teamQuery}
              onChange={setTeamQuery}
            />
            <EvaluationPeriodBadge
              period={period}
              isLoading={isPeriodLoading}
              isError={isPeriodError}
              errorStatus={getApiErrorStatus(periodError)}
              onEdit={isMaster ? () => setIsEditingPeriod(true) : undefined}
            />
          </div>

          {isMaster && isEditingPeriod && (
            <EvaluationPeriodBar
              isPending={isSettingPeriod}
              onConfirm={handlePeriodConfirm}
              onCancel={() => setIsEditingPeriod(false)}
            />
          )}

          <VoteGuidePanel />

          {notice && (
            <p className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200">{notice}</p>
          )}

          <VoteSlotBoard picks={picks} teamNameById={teamNameById} readOnly={readOnly} onClear={clear} />

          <div className="min-h-0 overflow-y-auto sm:max-h-[420px] border-b border-gray-100">{renderBody()}</div>

          {canVote && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                같은 팀은 한 칸에만 넣을 수 있습니다.
                {!isComplete && pickedCount > 0 && ` ${requiredCount}팀을 모두 골라야 저장할 수 있습니다.`}
              </p>
              <div className="flex justify-end gap-2">
                {isDirty && (
                  <button
                    type="button"
                    onClick={reset}
                    disabled={isSaving}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50 cursor-pointer transition-colors dark:hover:bg-gray-800"
                  >
                    되돌리기
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!canSave}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {isSaving ? "저장 중..." : "저장"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

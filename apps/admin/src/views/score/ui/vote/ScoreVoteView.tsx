"use client";

import { useCallback, useMemo, useState } from "react";
import { ConfirmModal, type ConfirmModalProps } from "@repo/ui";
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
import ScorePageLayout from "../ScorePageLayout";
import ScoreCard from "../ScoreCard";
import GradeToggle from "../GradeToggle";
import EvaluationPeriodBadge from "../EvaluationPeriodBadge";
import EvaluationPeriodBar from "../EvaluationPeriodBar";
import { SCORE_GRADE_STORAGE_KEY } from "./constants";
import { useUnsavedChangesGuard } from "./useUnsavedChangesGuard";
import { useVoteDraft } from "./useVoteDraft";
import VoteGuidePanel from "./VoteGuidePanel";
import VoteHowItWorks from "./VoteHowItWorks";
import VoteSlotBoard from "./VoteSlotBoard";
import VoteTeamList from "./VoteTeamList";

type Confirmation = Pick<
  ConfirmModalProps,
  "title" | "description" | "confirmLabel" | "cancelLabel" | "tone" | "onConfirm"
>;

const LEAVE_CONFIRMATION = {
  title: "저장하지 않은 순위 선정이 있습니다.",
  description: "나가면 변경한 순위가 사라집니다. 나가시겠습니까?",
  confirmLabel: "나가기",
  cancelLabel: "계속 선정하기",
};

// "순위 선정" 탭 — 선생님이 학년마다 1·2·3등 팀을 하나씩 고른다(1등 5점 · 2등 3점 · 3등 1점).
export default function ScoreVoteView() {
  const { grade: storedGrade, setGrade } = useStoredGrade(
    SCORE_GRADE_STORAGE_KEY,
  );
  const grade: VoteGrade = storedGrade ?? 1;
  const [teamQuery, setTeamQuery] = useState("");
  const [isEditingPeriod, setIsEditingPeriod] = useState(false);
  // 지금 확인받고 있는 동작 — null 이면 확인 모달을 띄우지 않는다
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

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
  const { mutate: setScorePeriod, isPending: isSettingPeriod } =
    useSetScorePeriod();

  const { data: projects = [], isLoading: isProjectsLoading } =
    useGetFilteredProjects(grade, storedGrade !== null);
  const {
    data: savedVote,
    isLoading: isVoteLoading,
    isError: isVoteError,
  } = useGetScoreVote(grade, canVote);
  // 한 학년만 투표하고 끝내지 않도록 다른 학년의 저장 여부도 함께 본다.
  const otherGrade: VoteGrade = grade === 1 ? 2 : 1;
  const { data: otherVote } = useGetScoreVote(otherGrade, canVote);
  const hasVoted = (v?: { first: number | null; second: number | null; third: number | null }) =>
    !!v && (v.first !== null || v.second !== null || v.third !== null);
  const doneGrades = ([grade, otherGrade] as VoteGrade[]).filter((g) =>
    hasVoted(g === grade ? savedVote : otherVote),
  );
  const isOtherGradePending = canVote && otherVote !== undefined && !hasVoted(otherVote);
  const { mutate: saveVote, isPending: isSaving } = usePutScoreVote();

  const { picks, isDirty, pickedCount, assign, clear, reset } = useVoteDraft(
    grade,
    savedVote,
  );
  const confirmLeave = useCallback(
    (proceed: () => void) =>
      setConfirmation({ ...LEAVE_CONFIRMATION, onConfirm: proceed }),
    [],
  );
  useUnsavedChangesGuard(isDirty, confirmLeave);

  // 기간을 못 불러왔을 때는 막지 않는다. 저장 시 서버가 기간을 검증하고 사유를 돌려준다.
  const isClosed = !!period && !period.isOpen;
  const readOnly = !canVote || isClosed || isPeriodLoading || isSaving;

  const sortedTeams = useMemo(
    () => [...projects].sort((a, b) => a.teamName.localeCompare(b.teamName)),
    [projects],
  );
  const teamNameById = useMemo(
    () => new Map(projects.map((p) => [p.id, p.teamName])),
    [projects],
  );
  const visibleTeams = sortedTeams.filter((t) =>
    matchesTeamQuery(t.teamName, teamQuery),
  );

  // 팀이 3개보다 적은 학년이면 있는 팀 수만큼만 고르면 된다. 전부 비우면 투표 철회.
  const requiredCount = Math.min(3, projects.length);
  const isComplete = pickedCount === requiredCount;
  const canSave = !readOnly && isDirty && (isComplete || pickedCount === 0);

  function handleGradeChange(next: VoteGrade) {
    if (next === grade) return;
    const changeGrade = () => {
      reset();
      setTeamQuery("");
      setGrade(next);
    };
    if (!isDirty) {
      changeGrade();
      return;
    }
    setConfirmation({
      title: LEAVE_CONFIRMATION.title,
      description: `${next}학년으로 바꾸면 변경한 순위가 사라집니다. 바꾸시겠습니까?`,
      confirmLabel: "바꾸기",
      cancelLabel: LEAVE_CONFIRMATION.cancelLabel,
      onConfirm: changeGrade,
    });
  }

  function handleSave() {
    const save = () => saveVote({ grade, ...picks }, { onSuccess: reset });
    if (pickedCount > 0) {
      save();
      return;
    }
    setConfirmation({
      title: `${grade}학년 투표를 모두 취소하시겠습니까?`,
      description: "저장된 순위 선정이 모두 지워집니다.",
      confirmLabel: "투표 취소",
      cancelLabel: "닫기",
      tone: "danger",
      onConfirm: save,
    });
  }

  function handlePeriodConfirm(startDate: string) {
    setScorePeriod(
      { category: "VOTE", startDate },
      { onSuccess: () => setIsEditingPeriod(false) },
    );
  }

  function renderNotice() {
    if (isMyInfoLoading || isPeriodLoading) return null;
    if (!canVote) return "순위 투표를 할 수 없는 계정입니다.";
    if (isPeriodError)
      return "심사 기간 정보를 불러오지 못했습니다. 저장하면 서버가 기간을 확인합니다.";
    if (isClosed) return "지금은 심사 기간이 아니라 순위를 저장할 수 없습니다.";
    return null;
  }

  function renderBody() {
    if (
      storedGrade === null ||
      isProjectsLoading ||
      isMyInfoLoading ||
      (canVote && isVoteLoading)
    ) {
      return (
        <p className="py-14 text-center text-sm text-gray-400">
          불러오는 중...
        </p>
      );
    }
    if (canVote && isVoteError) {
      return (
        <p className="py-14 text-center text-sm text-red-400">
          내 순위 선정을 불러오지 못했습니다.
        </p>
      );
    }
    return (
      <VoteTeamList
        teams={visibleTeams}
        picks={picks}
        readOnly={readOnly}
        onAssign={assign}
      />
    );
  }

  const notice = renderNotice();

  return (
    <ScorePageLayout
      description="선생님마다 팀 3곳에 1·2·3순위 표를 주고, 모든 선생님의 표를 합산해 최종 순위를 정합니다."
      actions={
        <EvaluationPeriodBadge
          period={period}
          isLoading={isPeriodLoading}
          isError={isPeriodError}
          errorStatus={getApiErrorStatus(periodError)}
          onEdit={isMaster ? () => setIsEditingPeriod(true) : undefined}
        />
      }
    >
      {isMaster && isEditingPeriod && (
        <EvaluationPeriodBar
          isPending={isSettingPeriod}
          onConfirm={handlePeriodConfirm}
          onCancel={() => setIsEditingPeriod(false)}
        />
      )}

      <VoteHowItWorks />

      {notice && <p className="text-sm text-gray-600 dark:text-gray-300">{notice}</p>}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <aside className="flex flex-col gap-6 lg:order-2 lg:sticky lg:top-24">
          <ScoreCard className="flex flex-col">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[17px] font-bold text-gray-900 dark:text-white">{grade}학년 내 투표</h2>
              <span className="text-sm tabular-nums text-gray-500">
                {pickedCount}/{requiredCount || 3}
              </span>
            </div>
            <div className="mt-2">
              <VoteSlotBoard picks={picks} teamNameById={teamNameById} readOnly={readOnly} onClear={clear} />
            </div>
            {canVote && (
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!canSave}
                  className="w-full rounded-xl bg-yellow-600 py-3 text-sm font-bold text-black transition-colors hover:bg-yellow-700 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 cursor-pointer"
                >
                  {isSaving ? "저장 중..." : isDirty ? "투표 저장" : "저장됨"}
                </button>
                {isDirty && (
                  <button
                    type="button"
                    onClick={reset}
                    disabled={isSaving}
                    className="w-full rounded-xl py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
                  >
                    변경 취소
                  </button>
                )}
                {isOtherGradePending && !isDirty && (
                  <button
                    type="button"
                    onClick={() => handleGradeChange(otherGrade)}
                    className="mt-1 w-full rounded-xl border border-[#f2d65a] bg-[#fdf9e7] px-3 py-2.5 text-left text-sm text-[#5c4a00] hover:bg-[#fbf2cb] cursor-pointer"
                  >
                    <b className="font-semibold">{otherGrade}학년 투표가 아직 비어 있습니다.</b> 눌러서 {otherGrade}학년도 투표해 주세요.
                  </button>
                )}
                <p className="pt-1 text-center text-xs text-gray-500">
                  {!isComplete && pickedCount > 0
                    ? `${requiredCount}팀을 모두 골라야 저장할 수 있습니다.`
                    : "같은 팀은 한 칸에만 넣을 수 있습니다."}
                </p>
              </div>
            )}
          </ScoreCard>
          <VoteGuidePanel />
        </aside>

        <ScoreCard className="flex flex-col !p-0 lg:order-1">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <GradeToggle grade={grade} onGradeChange={handleGradeChange} doneGrades={canVote ? doneGrades : undefined} />
            <TeamFilter
              teamNames={sortedTeams.map((t) => t.teamName)}
              value={teamQuery}
              onChange={setTeamQuery}
            />
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 px-4 py-2.5 text-xs text-gray-500 sm:px-6">
            <span className="tabular-nums">팀 {visibleTeams.length}개</span>
            <span>팀 오른쪽 숫자를 눌러 순위를 주세요</span>
          </div>
          <div className="min-h-0 border-t border-gray-100 lg:max-h-[680px] lg:overflow-y-auto">{renderBody()}</div>
        </ScoreCard>
      </div>

      {confirmation && (
        <ConfirmModal
          {...confirmation}
          onConfirm={() => {
            setConfirmation(null);
            confirmation.onConfirm();
          }}
          onClose={() => setConfirmation(null)}
        />
      )}
    </ScorePageLayout>
  );
}

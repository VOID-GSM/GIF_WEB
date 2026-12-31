"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import {
  AWARD_TYPES,
  getOtherVotedType,
  getVotedProjectId,
  type AwardCandidate,
  type AwardGrade,
  type AwardType,
  type AwardVoteStatus,
  type SaveAwardVoteRequest,
} from "@repo/lib";

import GradeSelector from "../components/GradeSelector/GradeSelector";
import VoteCandidateCard from "../components/Vote/VoteCandidateCard";
import VoteConfirmModal from "../components/Vote/VoteConfirmModal";
import {
  getVotePhase,
  hasVoteStarted,
  toPeriodParts,
  type PeriodParts,
} from "../components/Vote/votePeriod";

export interface AwardVoteViewProps {
  // 제목 위에 둘 영역 (admin의 투표·결과·설정 탭 등)
  header?: ReactNode;
  // 앱이 직접 처리하는 투표 불가 화면(비로그인 안내 등). 있으면 투표 본문 대신 보여준다.
  fallback?: ReactNode;
  status?: AwardVoteStatus;
  isStatusPending?: boolean;
  isStatusError?: boolean;
  candidates?: AwardCandidate[];
  isCandidatesPending?: boolean;
  isCandidatesError?: boolean;
  grade: AwardGrade;
  onGradeChange: (grade: AwardGrade) => void;
  // 저장이 끝나면(성공) 확인 모달을 닫는다. 실패 안내는 앱의 mutation이 맡는다.
  onVote: (request: SaveAwardVoteRequest) => Promise<unknown>;
  isVoting?: boolean;
  // 내 계정 유형의 투표가 꺼져 있을 때 안내 문구 (앱마다 사정이 달라 덮어쓸 수 있다)
  voterDisabledMessage?: ReactNode;
}

// 인기상·워스트상 투표 화면 본문 — client(학생·외부인) /vote 와 admin(선생님) /vote 가 같이 쓴다.
// 데이터와 투표 함수는 각 앱의 entities/award 훅에서 받아 props로 넘긴다.
export default function AwardVoteView({
  header,
  fallback,
  status,
  isStatusPending = false,
  isStatusError = false,
  candidates,
  isCandidatesPending = false,
  isCandidatesError = false,
  grade,
  onGradeChange,
  onVote,
  isVoting = false,
  voterDisabledMessage,
}: AwardVoteViewProps) {
  const t = useTranslations("vote");
  // 워스트상이 꺼져 있으면 제목·설명에서 워스트상을 뺀다.
  // 투표 현황을 아직 모르면(비로그인·불러오는 중) 두 상을 모두 적는다.
  const worst = status
    ? String(status.enabledTypes.includes("WORST"))
    : "unknown";

  return (
    <div className="min-h-dvh w-full bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:px-12 md:py-14">
        {header}
        <header className="flex flex-col gap-2">
          <h1 className="text-[24px] font-semibold tracking-[-0.5px] text-gray-900 md:text-[28px]">
            {t("title", { worst })}
          </h1>
          <p className="text-[14px] break-keep text-gray-500 md:text-[15px]">
            {t("description", { worst })}
          </p>
        </header>

        {fallback ??
          (isStatusPending ? (
            <VoteGridSkeleton />
          ) : isStatusError || !status ? (
            <EmptyMessage>{t("error.status")}</EmptyMessage>
          ) : (
            <VoteBody
              status={status}
              candidates={candidates}
              isCandidatesPending={isCandidatesPending}
              isCandidatesError={isCandidatesError}
              grade={grade}
              onGradeChange={onGradeChange}
              onVote={onVote}
              isVoting={isVoting}
              voterDisabledMessage={voterDisabledMessage}
            />
          ))}
      </div>
    </div>
  );
}

interface VoteBodyProps extends Omit<
  AwardVoteViewProps,
  "header" | "fallback" | "status" | "isStatusPending" | "isStatusError"
> {
  status: AwardVoteStatus;
}

function VoteBody({
  status,
  candidates,
  isCandidatesPending,
  isCandidatesError,
  grade,
  onGradeChange,
  onVote,
  isVoting = false,
  voterDisabledMessage,
}: VoteBodyProps) {
  const t = useTranslations("vote");
  const [selectedType, setSelectedType] = useState<AwardType>("POPULAR");
  // 모달을 연 시점의 상·학년을 함께 저장한다. 모달이 열린 동안 refetch로 탭이 바뀌어도 고른 상으로 투표한다.
  const [confirmTarget, setConfirmTarget] = useState<{
    type: AwardType;
    grade: AwardGrade;
    candidate: AwardCandidate;
  } | null>(null);

  // 인기상은 결과가 공지돼 닫혀도 내 표를 볼 수 있게 항상, 워스트상은 MASTER가 켰을 때만 탭을 보여준다.
  const availableTypes = AWARD_TYPES.filter(
    (type) => type === "POPULAR" || status.enabledTypes.includes(type),
  );
  // 투표 중에 워스트상이 꺼지면 인기상 탭으로 돌아간다.
  const type = availableTypes.includes(selectedType) ? selectedType : "POPULAR";

  const phase = getVotePhase(status.startAt, status.endAt, status.isOpen);
  const canVote =
    status.voterEnabled && status.isOpen && status.enabledTypes.includes(type);

  const votedProjectId = getVotedProjectId(status.votes, type, grade);

  const confirmVotedProjectId = confirmTarget
    ? getVotedProjectId(status.votes, confirmTarget.type, confirmTarget.grade)
    : undefined;
  const previous =
    confirmVotedProjectId !== undefined
      ? candidates?.find(
          (candidate) => candidate.projectId === confirmVotedProjectId,
        )
      : undefined;

  const handleConfirm = async () => {
    if (!confirmTarget) return;
    try {
      await onVote({
        type: confirmTarget.type,
        grade: confirmTarget.grade,
        projectId: confirmTarget.candidate.projectId,
      });
      setConfirmTarget(null);
    } catch {
      // 실패 안내(토스트·가입 화면 이동)는 앱의 mutation이 처리한다. 모달은 그대로 둬서 다시 시도할 수 있게 한다.
    }
  };

  // 인기상은 결과가 공지되면 기간 안이어도 닫힌다(enabledTypes에서 빠짐).
  // 시작 전에 공지됐으면 서버가 원래 endAt을 줘서 phase가 upcoming이므로 시작 시각으로 다시 가린다.
  const isTypeClosed =
    !status.enabledTypes.includes(type) &&
    (phase === "open" ||
      (phase === "upcoming" && hasVoteStarted(status.startAt)));
  const typeClosedNotice = t("notice.typeClosed", { type: t(`type.${type}`) });

  // 기간 밖이면 투표자 유형과 상관없이 아무도 투표할 수 없으므로 기간 안내를 먼저 보여준다.
  const notice =
    phase !== "open"
      ? isTypeClosed
        ? typeClosedNotice
        : t(`notice.${phase}`)
      : !status.voterEnabled
        ? (voterDisabledMessage ?? t("notice.voterDisabled"))
        : isTypeClosed
          ? typeClosedNotice
          : null;

  return (
    <>
      <div className="flex flex-col gap-3">
        <VotePeriod startAt={status.startAt} endAt={status.endAt} />
        {notice && (
          <p
            role="status"
            className="rounded-[12px] border border-yellow-200 bg-yellow-50 px-4 py-3 text-[14px] break-keep text-gray-700"
          >
            {notice}
          </p>
        )}
      </div>

      {availableTypes.length > 1 && (
        <div
          role="tablist"
          aria-label={t("typeTabs")}
          className="flex gap-2 border-b border-gray-200"
        >
          {availableTypes.map((awardType) => (
            <button
              key={awardType}
              type="button"
              role="tab"
              aria-selected={awardType === type}
              onClick={() => setSelectedType(awardType)}
              className={`-mb-px cursor-pointer border-b-2 px-4 py-2.5 text-[15px] font-semibold transition-colors ${
                awardType === type
                  ? "border-yellow-600 text-gray-900"
                  : "border-transparent text-gray-400 hover:text-gray-600"
              }`}
            >
              {t(`type.${awardType}`)}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <GradeSelector grade={grade} onGradeChange={onGradeChange} size="sm" />
        <VoteProgress status={status} type={type} />
      </div>

      {isCandidatesPending ? (
        <VoteGridSkeleton />
      ) : isCandidatesError || !candidates ? (
        <EmptyMessage>{t("error.candidates")}</EmptyMessage>
      ) : candidates.length === 0 ? (
        <EmptyMessage>{t("empty")}</EmptyMessage>
      ) : (
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {candidates.map((candidate) => {
            const selected = candidate.projectId === votedProjectId;
            const otherVotedType = getOtherVotedType(
              status,
              type,
              grade,
              candidate.projectId,
            );
            return (
              <li key={candidate.projectId}>
                <VoteCandidateCard
                  candidate={candidate}
                  selected={selected}
                  otherVotedType={otherVotedType}
                  // 학생은 자기 팀에 투표할 수 없고, 이미 고른 팀을 다시 고를 필요는 없다.
                  // 한 팀에 두 상을 함께 투표할 수도 없다.
                  disabled={
                    !canVote ||
                    candidate.isMyTeam ||
                    selected ||
                    otherVotedType !== undefined ||
                    isVoting
                  }
                  onClick={() => setConfirmTarget({ type, grade, candidate })}
                  projectHref={`/projects/${candidate.projectId}`}
                />
              </li>
            );
          })}
        </ul>
      )}

      {confirmTarget && (
        <VoteConfirmModal
          type={confirmTarget.type}
          grade={confirmTarget.grade}
          candidate={confirmTarget.candidate}
          previous={previous}
          isPending={isVoting}
          onConfirm={handleConfirm}
          onClose={() => setConfirmTarget(null)}
        />
      )}
    </>
  );
}

function VotePeriod({
  startAt,
  endAt,
}: {
  startAt: string | null;
  endAt: string | null;
}) {
  const t = useTranslations("vote.period");
  const start = toPeriodParts(startAt);
  const end = toPeriodParts(endAt);
  const format = (parts: PeriodParts) => t("date", { ...parts });

  return (
    <p className="text-[14px] font-medium text-gray-600">
      <span className="mr-2 text-gray-400">{t("label")}</span>
      {start && end
        ? t("range", { start: format(start), end: format(end) })
        : t("unscheduled")}
    </p>
  );
}

function VoteProgress({
  status,
  type,
}: {
  status: AwardVoteStatus;
  type: AwardType;
}) {
  const t = useTranslations("vote.progress");
  const tGrade = useTranslations("grade");
  const grades: AwardGrade[] = [1, 2];

  return (
    <ul className="flex gap-2" aria-label={t("label")}>
      {grades.map((g) => {
        const done = getVotedProjectId(status.votes, type, g) !== undefined;
        return (
          <li
            key={g}
            className={`rounded-full px-3 py-1.5 text-[13px] font-medium ${
              done ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
            }`}
          >
            {tGrade("label", { grade: g })} · {done ? t("done") : t("todo")}
          </li>
        );
      })}
    </ul>
  );
}

function EmptyMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-center break-keep text-gray-500">{children}</p>
    </div>
  );
}

function VoteGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="h-[120px] animate-pulse rounded-[12px] bg-gray-100"
        />
      ))}
    </div>
  );
}

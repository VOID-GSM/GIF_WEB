"use client";

import { useTranslations } from "next-intl";

import type { AwardCandidate } from "@repo/lib";

import ProjectLogo from "../ProjectLogo/ProjectLogo";

interface VoteCandidateCardProps {
  candidate: AwardCandidate;
  // 이 상·학년에서 내가 고른 팀
  selected: boolean;
  disabled: boolean;
  onClick: () => void;
}

// 투표 후보 카드 — 담당 선생님 배정 화면의 프로젝트 카드(로고·프로젝트명)에 한 줄 소개를 더했다.
export default function VoteCandidateCard({
  candidate,
  selected,
  disabled,
  onClick,
}: VoteCandidateCardProps) {
  const t = useTranslations("vote.card");

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`relative flex w-full cursor-pointer flex-col overflow-hidden rounded-[12px] bg-white text-left shadow-new transition-all duration-200 ease-out enabled:hover:-translate-y-1 enabled:hover:shadow-lg disabled:cursor-not-allowed ${
        selected ? "ring-2 ring-yellow-600" : ""
      } ${disabled && !selected ? "opacity-50" : ""}`}
    >
      {(selected || candidate.isMyTeam) && (
        <span
          className={`absolute top-2 left-2 z-10 rounded-full px-2.5 py-1 text-[12px] font-semibold ${
            selected ? "bg-yellow-600 text-gray-900" : "bg-gray-900/70 text-white"
          }`}
        >
          {selected ? t("myVote") : t("myTeam")}
        </span>
      )}
      <div className="aspect-[2/1] w-full">
        <ProjectLogo
          src={candidate.logo}
          alt={candidate.name}
          className="h-full w-full object-cover"
          fallbackClassName="h-full w-full bg-white object-contain p-5"
        />
      </div>
      <div
        className={`flex min-h-[88px] flex-col justify-center gap-0.5 px-5 py-3 leading-[1.4] transition-colors ${
          selected ? "bg-yellow-100" : "bg-yellow-50"
        }`}
      >
        <p className="truncate text-[18px] font-semibold tracking-[-0.5px] text-gray-900">
          {candidate.name}
        </p>
        <p className="truncate text-[13px] font-medium text-gray-500">
          {candidate.teamName}
        </p>
        <p
          className="truncate text-[14px] text-gray-600"
          title={candidate.summary ?? undefined}
        >
          {candidate.summary ?? t("noSummary")}
        </p>
      </div>
    </button>
  );
}

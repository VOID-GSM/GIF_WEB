"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  trimSummaryPrefix,
  useGetAwardCandidateIntro,
  type AwardCandidate,
  type AwardType,
} from "@repo/lib";

import ProjectLogo from "../ProjectLogo/ProjectLogo";

interface VoteCandidateCardProps {
  candidate: AwardCandidate;
  // 이 상·학년에서 내가 고른 팀
  selected: boolean;
  // 이 팀을 이미 고른 다른 상. 있으면 이 상으로는 투표할 수 없다.
  otherVotedType?: AwardType;
  disabled: boolean;
  onClick: () => void;
  // 프로젝트 상세 경로. 행 클릭은 투표라서 상세 이동은 별도 링크로 둔다.
  projectHref: string;
}

// 투표 후보 행 — 왼쪽 로고, 오른쪽 프로젝트명·팀명·소개.
// AI 요약은 문장이 길고 앞부분이 비슷해서, 잘리지 않게 가로 행으로 여러 줄을 보여준다.
export default function VoteCandidateCard({
  candidate,
  selected,
  otherVotedType,
  disabled,
  onClick,
  projectHref,
}: VoteCandidateCardProps) {
  const t = useTranslations("vote.card");
  // 저장된 AI 요약이 없는 팀만 따로 받아 온다.
  const { data: fallbackIntro, isLoading: isIntroLoading } =
    useGetAwardCandidateIntro(candidate.projectId, {
      enabled: !candidate.summary,
    });
  const intro = candidate.summary || fallbackIntro;
  const badge = selected
    ? t("myVote")
    : candidate.isMyTeam
      ? t("myTeam")
      : otherVotedType
        ? t("otherVote", { type: otherVotedType })
        : null;

  return (
    // 버튼 안에 링크를 넣을 수 없어 형제로 두고 오른쪽 위에 겹친다.
    // 투표할 수 없어 행이 비활성화돼도 링크는 누를 수 있다.
    <div className="relative">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={selected}
        className={`flex w-full cursor-pointer items-start gap-4 rounded-[12px] border bg-white p-4 pr-28 text-left transition-colors disabled:cursor-not-allowed ${
          selected
            ? "border-yellow-600 bg-yellow-50"
            : "border-gray-100 enabled:hover:border-yellow-600 enabled:hover:bg-yellow-50"
        } ${disabled && !selected ? "opacity-50" : ""}`}
      >
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[10px] border border-gray-100 bg-white sm:h-[72px] sm:w-[72px]">
          <ProjectLogo
            src={candidate.logo}
            alt={candidate.name}
            className="h-full w-full object-cover"
            fallbackClassName="h-full w-full bg-white object-contain p-2"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <p className="truncate text-[17px] font-semibold tracking-[-0.4px] text-gray-900">
              {candidate.name}
            </p>
            {badge && (
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[12px] font-semibold ${
                  selected
                    ? "bg-yellow-600 text-gray-900"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {badge}
              </span>
            )}
          </div>
          <p className="truncate text-[13px] font-medium text-gray-500">
            {candidate.teamName}
          </p>
          {isIntroLoading ? (
            <span
              className="my-1 block h-3 w-2/3 animate-pulse rounded bg-gray-100"
              aria-hidden
            />
          ) : (
            <p className="line-clamp-3 text-[14px] leading-[1.5] break-keep text-gray-600">
              {intro
                ? trimSummaryPrefix(intro, candidate.name)
                : t("noSummary")}
            </p>
          )}
        </div>
      </button>
      <Link
        href={projectHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("viewProjectLabel", { name: candidate.name })}
        className="absolute top-3 right-3 rounded-full border border-gray-200 bg-white px-3 py-1 text-[12px] font-medium text-gray-600 transition-colors hover:border-yellow-600 hover:text-gray-900"
      >
        {t("viewProject")}
      </Link>
    </div>
  );
}

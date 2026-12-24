"use client";

import { useTranslations } from "next-intl";

import type { AwardGrade, AwardType, AwardWinner } from "@repo/lib";

import ProjectLogo from "../ProjectLogo/ProjectLogo";

interface AwardWinnerSectionProps {
  grade: AwardGrade;
  // 공지 응답의 popular·worst. null(비공개)인 상은 그리지 않는다.
  popular?: AwardWinner[] | null;
  worst?: AwardWinner[] | null;
}

// 등수 페이지 하단의 인기상·워스트상 수상팀. MASTER가 공개한 상만 보여준다.
export default function AwardWinnerSection({
  grade,
  popular,
  worst,
}: AwardWinnerSectionProps) {
  const awards = (
    [
      ["POPULAR", popular],
      ["WORST", worst],
    ] as const
  ).filter(
    (entry): entry is readonly [AwardType, AwardWinner[]] => entry[1] != null,
  );

  if (awards.length === 0) return null;

  return (
    <div className="mx-auto mt-16 flex w-full max-w-3xl flex-col gap-10 md:mt-24">
      {awards.map(([type, winners]) => (
        <AwardGroup
          key={type}
          type={type}
          winners={winners.filter((winner) => winner.grade === grade)}
        />
      ))}
    </div>
  );
}

function AwardGroup({
  type,
  winners,
}: {
  type: AwardType;
  winners: AwardWinner[];
}) {
  const t = useTranslations("rank.award");

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-center text-[20px] font-semibold tracking-[-0.5px] text-gray-900 md:text-[24px]">
        {t(`title.${type}`)}
      </h2>
      {winners.length === 0 ? (
        <p className="text-center text-gray-500">{t("empty")}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {winners.map((winner) => (
            <li
              key={winner.projectId}
              className="flex items-center gap-4 rounded-2xl bg-white px-4 py-3 shadow-new sm:px-6 sm:py-4"
            >
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[10px] bg-yellow-50 sm:h-14 sm:w-14">
                <ProjectLogo
                  src={winner.logo}
                  alt={winner.name}
                  className="h-full w-full object-cover"
                  fallbackClassName="h-full w-full bg-white object-contain p-2"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[16px] font-semibold text-gray-900 sm:text-[18px]">
                  {winner.name}
                </p>
                <p className="truncate text-[13px] font-medium text-gray-500 sm:text-[14px]">
                  {winner.teamName}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {winner.isTied && (
                  <span className="rounded-full bg-yellow-100 px-2.5 py-0.5 text-[12px] font-medium text-gray-700">
                    {t("tied")}
                  </span>
                )}
                {/* 득표수 공개가 꺼져 있으면 서버가 null로 내려준다. */}
                {winner.voteCount !== null && (
                  <p className="text-[13px] font-medium text-gray-600 sm:text-[14px]">
                    {t("votes", { count: winner.voteCount })}
                    {winner.voteRate !== null &&
                      ` (${t("rate", { rate: winner.voteRate })})`}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

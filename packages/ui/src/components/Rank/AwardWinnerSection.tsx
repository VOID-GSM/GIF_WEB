"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import type { AwardGrade, AwardType, AwardWinner } from "@repo/lib";

import ProjectLogo from "../ProjectLogo/ProjectLogo";

interface AwardWinnerSectionProps {
  grade: AwardGrade;
  // 공지 응답의 popular·worst. null(비공개)인 상은 그리지 않는다.
  popular?: AwardWinner[] | null;
  worst?: AwardWinner[] | null;
}

const ICON_SHADOW =
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_4px_10px_-4px_rgba(0,0,0,0.3)]";

// 상 종류 아이콘 배지. 그라데이션은 이 작은 배지에만 쓴다.
const AWARD_ICON: Record<AwardType, { badge: string; path: string }> = {
  POPULAR: {
    badge: `bg-gradient-to-br from-yellow-300 via-yellow-600 to-orange-400 ${ICON_SHADOW}`,
    // 하트
    path: "M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1Z",
  },
  WORST: {
    badge: `bg-gradient-to-br from-gray-300 via-gray-500 to-gray-700 ${ICON_SHADOW}`,
    // 아래 방향 엄지
    path: "M7 4h9.2a2 2 0 0 1 2 1.6l1.3 6.5a2 2 0 0 1-2 2.4H13l.7 3.6a1.6 1.6 0 0 1-2.9 1.2L7 13.5V4Zm-3 0h1.5v9.5H4z",
  },
};

// 1~3위 아래의 인기상·워스트상. MASTER가 공개한 상만, 득표수 없이 수상팀만 보여준다.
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
    <div
      className={`grid divide-y divide-gray-200 overflow-hidden rounded-3xl border border-gray-200 bg-white dark:divide-gray-700 dark:border-gray-700 ${
        awards.length > 1
          ? "@xl:grid-cols-2 @xl:divide-x @xl:divide-y-0"
          : ""
      }`}
    >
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
  const icon = AWARD_ICON[type];

  return (
    <section className="flex min-w-0 flex-col gap-3 p-4 @2xl:p-6">
      <h2 className="flex items-center gap-2.5 text-base font-bold text-gray-900">
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-lg ${icon.badge}`}
          aria-hidden
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white">
            <path d={icon.path} />
          </svg>
        </span>
        {t(`title.${type}`)}
      </h2>
      {winners.length === 0 ? (
        <p className="text-sm text-gray-500">{t("empty")}</p>
      ) : (
        <ul className="-mx-2 flex flex-col">
          {winners.map((winner) => (
            <li key={winner.projectId}>
              <Link
                href={`/projects/${winner.projectId}`}
                className="flex items-center gap-3 rounded-xl p-2 outline-none transition-colors hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-yellow-600"
              >
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white shadow-[0_6px_14px_-10px_rgba(0,0,0,0.45)]">
                  <ProjectLogo
                    src={winner.logo}
                    alt={winner.name}
                    className="h-full w-full object-cover"
                    fallbackClassName="h-full w-full bg-white object-contain p-1.5"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold text-gray-900">
                    {winner.name}
                  </p>
                  <p className="truncate text-[13px] text-gray-500">
                    {winner.teamName}
                  </p>
                </div>
                {winner.isTied && (
                  <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                    {t("tied")}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

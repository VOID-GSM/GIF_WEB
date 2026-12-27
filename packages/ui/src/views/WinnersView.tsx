"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import Reveal from "../landing/Reveal";
import { WINNERS, type WinnerItem } from "../landing/data";
import { SectionHeading, highlight } from "../landing/styles";

const GRADES = [1, 2] as const;

// 수상 등급별 메달 점 색상
const RANK_DOT: Record<WinnerItem["rank"], string> = {
  grand: "bg-yellow-600",
  excellence: "bg-gray-400",
  encouragement: "bg-orange-400",
};

/** 로고가 있으면 이미지를, 없으면 팀 이니셜을 보여준다. */
function WinnerLogo({ winner }: { winner: WinnerItem }) {
  const [failed, setFailed] = useState(false);

  if (!winner.logo || failed) {
    return (
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gray-200 text-[18px] font-bold text-gray-900">
        {(winner.team || winner.title).charAt(0)}
      </div>
    );
  }

  // 로고 이미지는 다크모드에서도 흰 배경을 유지해야 읽힌다.
  return (
    <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-[#ffffff]">
      <Image
        src={winner.logo}
        alt={winner.title}
        width={56}
        height={56}
        unoptimized
        className="h-full w-full object-contain"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

function WinnerCard({
  winner,
  featured,
}: {
  winner: WinnerItem;
  featured: boolean;
}) {
  const t = useTranslations("intro.winners");
  return (
    <article
      className={`flex h-full flex-col rounded-[24px] border bg-white p-8 transition-colors ${
        featured
          ? "border-gray-900 dark:border-yellow-600"
          : "border-gray-200 hover:border-gray-300"
      }`}
    >
      <div className="flex items-start justify-between">
        <WinnerLogo winner={winner} />
        <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-gray-700">
          <span className={`h-2 w-2 rounded-full ${RANK_DOT[winner.rank]}`} />
          {t(`rank.${winner.rank}`)}
        </span>
      </div>

      <h3 className="mt-8 text-[24px] font-bold tracking-[-0.03em] text-gray-900">
        {winner.title}
      </h3>
      {winner.team && (
        <p className="mt-1 text-[14px] text-gray-500">Team {winner.team}</p>
      )}
      <p className="mt-4 break-keep text-[15px] leading-relaxed text-gray-600">
        {t(`desc.${winner.descKey}`)}
      </p>
      {winner.members.length > 0 && (
        <div className="mt-auto pt-8">
          <p className="break-keep border-t border-gray-200 pt-5 text-[13px] leading-relaxed text-gray-500">
            {winner.members.join(" · ")}
          </p>
        </div>
      )}
    </article>
  );
}

export default function WinnersView() {
  const t = useTranslations("intro.winners");
  const [grade, setGrade] = useState<(typeof GRADES)[number]>(1);
  const winners = WINNERS.filter((winner) => winner.grade === grade);

  return (
    <main className="mx-auto max-w-6xl px-6 pb-32 pt-32 sm:pt-40">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <Reveal>
          <SectionHeading
            as="h1"
            title={t.rich("title", { hl: highlight })}
            description={t("subtitle")}
          />
        </Reveal>

        {/* 학년 선택 — 세그먼트 컨트롤 */}
        <Reveal delay={80}>
          <div
            role="tablist"
            className="inline-flex shrink-0 rounded-full border border-gray-200 p-1"
          >
            {GRADES.map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={grade === g}
                onClick={() => setGrade(g)}
                className={`h-10 cursor-pointer rounded-full px-5 text-[14px] font-semibold transition-colors ${
                  grade === g
                    ? "bg-gray-900 text-white dark:bg-yellow-600 dark:text-[#171717]"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {t("grade", { grade: g })}
              </button>
            ))}
          </div>
        </Reveal>
      </div>

      {/* 최우수상을 가운데에 두고 우수·장려상을 양옆에 (모바일은 1→2→3위) */}
      <div key={grade} className="mt-14 grid gap-5 md:grid-cols-3">
        {winners.map((winner, i) => {
          const orderClass =
            i === 0
              ? "order-1 md:order-2"
              : i === 1
                ? "order-2 md:order-1"
                : "order-3";

          return (
            <Reveal
              key={`${grade}-${winner.team}-${winner.title}`}
              delay={i * 100}
              className={`h-full ${orderClass}`}
            >
              <WinnerCard winner={winner} featured={i === 0} />
            </Reveal>
          );
        })}
      </div>
    </main>
  );
}

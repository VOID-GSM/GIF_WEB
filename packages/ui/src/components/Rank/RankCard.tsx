"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { RankItem, RankProjectDetail } from "@repo/lib";

import Markdown from "../Markdown/Markdown";
import ProjectLogo from "../ProjectLogo/ProjectLogo";
import { MEDAL_STYLES, toMedalPlace } from "./rankMedal";

interface RankCardProps {
  item: RankItem;
  /** 팀 소개·팀원. 아직 불러오는 중이면 undefined */
  detail?: RankProjectDetail;
  isDetailLoading: boolean;
  /** 1위 카드: 전체 폭, 큰 로고, 금색 그라데이션 테두리 */
  featured?: boolean;
}

const APPEAR = "motion-safe:animate-[podium-appear_500ms_ease-out_both]";

// 접힌 소개의 최대 높이. 이보다 길 때만 "더 보기"를 보여준다.
const COLLAPSED_HEIGHT = { featured: 168, normal: 132 } as const;

export default function RankCard({
  item,
  detail,
  isDetailLoading,
  featured = false,
}: RankCardProps) {
  const t = useTranslations("rank");
  const style = MEDAL_STYLES[toMedalPlace(item.rank) ?? 3];
  const href = item.projectId ? `/projects/${item.projectId}` : null;

  const logo = (
    <div
      className={`shrink-0 overflow-hidden rounded-2xl bg-white shadow-[0_10px_24px_-14px_rgba(0,0,0,0.4)] ${
        featured ? "h-20 w-20 @2xl:h-28 @2xl:w-28" : "h-16 w-16"
      }`}
    >
      <ProjectLogo
        src={item.logo}
        alt={item.name}
        className="h-full w-full object-cover"
        fallbackClassName="h-full w-full bg-white object-contain p-2"
      />
    </div>
  );

  const body = (
    <div
      className={`flex h-full flex-col rounded-[calc(1.5rem-1px)] p-5 @2xl:p-7 ${
        style.surface
      }`}
    >
      <header className="flex items-center gap-4 @2xl:gap-5">
        {href ? (
          <Link href={href} tabIndex={-1} aria-hidden>
            {logo}
          </Link>
        ) : (
          logo
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold tabular-nums text-white ${style.medal}`}
              aria-hidden
            >
              {item.rank}
            </span>
            <span className="text-sm font-semibold text-gray-700">
              {t("place", { rank: item.rank })}
            </span>
            {item.isTied && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                {t("tied")}
              </span>
            )}
          </div>
          <h3
            className={`mt-1.5 truncate font-bold tracking-[-0.4px] text-gray-900 ${
              featured ? "text-xl @2xl:text-[26px]" : "text-lg"
            }`}
          >
            {href ? (
              <Link
                href={href}
                className="rounded-md outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-yellow-600"
              >
                {item.name}
              </Link>
            ) : (
              item.name
            )}
          </h3>
          <p className="truncate text-sm text-gray-500">{item.teamName}</p>
        </div>
      </header>

      {isDetailLoading ? (
        <DetailSkeleton />
      ) : detail ? (
        <>
          {detail.members.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {detail.members.map((member, index) => (
                <li
                  key={`${member.name}-${index}`}
                  className={`flex items-center gap-1.5 rounded-full bg-gray-100 py-1 text-[13px] ${
                    member.isLeader
                      ? "pr-2.5 pl-1 font-semibold text-gray-900"
                      : "px-2.5 font-medium text-gray-700"
                  }`}
                >
                  {/* 카드 바탕이 금·주황 그라데이션이라 옅은 노란 칩은 묻힌다 — 칩은 다른 팀원과 같게 두고 진한 노란 배지로 구분 */}
                  {member.isLeader && (
                    <span className="rounded-full bg-yellow-600 px-1.5 py-0.5 text-[11px] leading-none font-bold text-gray-900">
                      {t("leader")}
                    </span>
                  )}
                  {member.name}
                </li>
              ))}
            </ul>
          )}
          <Description
            content={detail.description}
            collapsedHeight={
              featured ? COLLAPSED_HEIGHT.featured : COLLAPSED_HEIGHT.normal
            }
          />
        </>
      ) : null}

      {href && (
        <div className="mt-auto pt-5">
          <Link
            href={href}
            className="inline-flex rounded-lg text-sm font-semibold text-gray-900 underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-yellow-600"
          >
            {t("viewProject")}
          </Link>
        </div>
      )}
    </div>
  );

  // 테두리·바탕: 금(1위)·주황(2위)·은(3위) 그라데이션. 공동 순위는 같은 색.
  return (
    <article
      className={`rounded-3xl p-px ${APPEAR} ${style.delay} ${style.frame}`}
    >
      {body}
    </article>
  );
}

function Description({
  content,
  collapsedHeight,
}: {
  content: string;
  collapsedHeight: number;
}) {
  const t = useTranslations("rank");
  const ref = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (el) setIsOverflowing(el.scrollHeight > collapsedHeight + 8);
  }, [content, collapsedHeight]);

  if (!content.trim()) {
    return <p className="mt-5 text-sm text-gray-500">{t("noDescription")}</p>;
  }

  const isCollapsed = isOverflowing && !isExpanded;

  return (
    <div className="mt-5">
      <div
        ref={ref}
        className="relative overflow-hidden"
        style={isCollapsed ? { maxHeight: collapsedHeight } : undefined}
      >
        <Markdown content={content} className="text-sm leading-[1.75]" />
        {isCollapsed && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent dark:from-gray-900"
            aria-hidden
          />
        )}
      </div>
      {isOverflowing && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((prev) => !prev)}
          className="mt-2 cursor-pointer rounded-md text-[13px] font-semibold text-gray-500 outline-none hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-yellow-600"
        >
          {isExpanded ? t("showLess") : t("showMore")}
        </button>
      )}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="mt-5 flex flex-col gap-2" aria-hidden>
      <div className="flex gap-1.5">
        <div className="h-7 w-16 animate-pulse rounded-full bg-gray-100" />
        <div className="h-7 w-14 animate-pulse rounded-full bg-gray-100" />
        <div className="h-7 w-14 animate-pulse rounded-full bg-gray-100" />
      </div>
      <div className="mt-2 h-3.5 w-full animate-pulse rounded bg-gray-100" />
      <div className="h-3.5 w-11/12 animate-pulse rounded bg-gray-100" />
      <div className="h-3.5 w-2/3 animate-pulse rounded bg-gray-100" />
    </div>
  );
}

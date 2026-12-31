"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { ProjectLogo } from "@repo/ui";

import { useGetCatChaseRounds } from "@/entities/cat-chase";
import { useGetMyComments, useGetMyLikedProjects } from "@/entities/engagement";
import { formatTimestamp } from "@/entities/form";
import { useGetRetrospectives } from "@/entities/retrospective";
import { ThynAvatar, ThynItemCard, useGetThynItems } from "@/entities/thyn";
import { uniqueBy } from "@/shared/utils";
import RetrospectiveCard from "@/widgets/retrospective/ui/RetrospectiveCard";

type ActivityTab =
  | "retrospective"
  | "bookmark"
  | "assessment"
  | "thyn"
  | "comment"
  | "like";

const TABS: ActivityTab[] = [
  "retrospective",
  "bookmark",
  "assessment",
  "thyn",
  "comment",
  "like",
];

// 회고록·북마크는 재학생 전용 기능이라 외부 사용자에게는 뺀다
const EXTERNAL_TABS: ActivityTab[] = ["assessment", "thyn", "comment", "like"];

interface ActivityTabsProps {
  isExternal?: boolean;
}

export default function ActivityTabs({
  isExternal = false,
}: ActivityTabsProps) {
  const t = useTranslations("mypage.activity");
  const tabs = isExternal ? EXTERNAL_TABS : TABS;
  const [tab, setTab] = useState<ActivityTab>(tabs[0]);

  return (
    <section className="flex flex-col gap-5 rounded-xl bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.15)]">
      <div className="flex gap-1 overflow-x-auto border-b border-gray-100" role="tablist">
        {tabs.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`shrink-0 cursor-pointer border-b-2 px-3 pb-3 text-[14px] font-medium transition-colors ${
              tab === key
                ? "border-yellow-600 text-gray-900"
                : "border-transparent text-gray-400 hover:text-gray-700"
            }`}
          >
            {t(`tabs.${key}`)}
          </button>
        ))}
      </div>

      {tab === "retrospective" && <RetrospectiveList mine />}
      {tab === "bookmark" && <RetrospectiveList bookmarkedOnly />}
      {tab === "assessment" && <AssessmentHistory />}
      {tab === "thyn" && <ThynHistory />}
      {tab === "comment" && <CommentHistory />}
      {tab === "like" && <LikeHistory />}
    </section>
  );
}

function Message({ text, tone = "default" }: { text: string; tone?: "default" | "error" }) {
  return (
    <p
      className={`py-10 text-center text-[14px] ${
        tone === "error" ? "text-red-500" : "text-gray-500"
      }`}
    >
      {text}
    </p>
  );
}

function RetrospectiveList({
  mine,
  bookmarkedOnly,
}: {
  mine?: boolean;
  bookmarkedOnly?: boolean;
}) {
  const t = useTranslations("mypage.activity");
  const { data, isLoading, isError } = useGetRetrospectives({ mine, bookmarkedOnly });

  if (isLoading) return <Message text={t("loading")} />;
  if (isError) return <Message text={t("retrospectiveError")} tone="error" />;
  if (data.length === 0)
    return (
      <Message
        text={mine ? t("noMine") : t("noBookmark")}
      />
    );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {data.map((retrospective, index) => (
        <RetrospectiveCard
          key={retrospective.id}
          retrospective={retrospective}
          animationDelayMs={index * 40}
          linkAuthor={false}
        />
      ))}
    </div>
  );
}

function AssessmentHistory() {
  const t = useTranslations("mypage.activity");
  const { data: rounds = [], isLoading, isError } = useGetCatChaseRounds();

  if (isLoading) return <Message text={t("loading")} />;
  if (isError) return <Message text={t("assessmentError")} tone="error" />;
  if (rounds.length === 0) return <Message text={t("noAssessment")} />;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-gray-400">{t("catChase")}</span>
        <Link
          href="/assessment/cat-chase/records"
          className="text-[13px] font-medium text-gray-500 hover:text-gray-800"
        >
          {t("viewAllRecords")}
        </Link>
      </div>
      <ul className="flex flex-col gap-2">
        {rounds.map((round) => {
          const status = !round.finished
            ? t("inProgress")
            : round.completed
              ? t("earnedCoin", { coin: round.earnedCoin })
              : t("stopped");
          return (
            <li key={round.roundId}>
              <Link
                href={`/assessment/cat-chase/records/${round.roundId}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 px-4 py-3 transition-colors hover:bg-gray-100"
              >
                <div className="flex flex-col">
                  <span className="text-[14px] font-medium text-gray-800">
                    {t("correctCount", {
                      correct: round.correctCount,
                      total: round.questionCount,
                    })}
                  </span>
                  <span className="text-[12px] text-gray-400">
                    {formatTimestamp(round.createdAt)}
                  </span>
                </div>
                <span className="shrink-0 text-[13px] font-medium text-gray-900">
                  {status}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ThynHistory() {
  const t = useTranslations("mypage.activity");
  const { data: items = [], isLoading, isError } = useGetThynItems();

  if (isLoading) return <Message text={t("loading")} />;
  if (isError) return <Message text={t("thynError")} tone="error" />;

  const equippedItems = items.filter((item) => item.equipped);
  // 기본 아이템은 누구나 가지고 있어 구매 내역에서 뺀다
  const ownedItems = items.filter((item) => item.owned && !item.isDefault);

  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <div className="flex shrink-0 flex-col items-center gap-4 rounded-2xl bg-gradient-to-b from-yellow-50 to-yellow-100 px-8 dark:from-yellow-950/40 dark:to-yellow-900/30 pt-6 pb-5 md:w-[220px]">
        <div className="relative flex flex-col items-center">
          <ThynAvatar items={equippedItems} width={128} fitHeadroom className="z-10" />
          {/* 바닥 그림자 */}
          <div className="-mt-3 h-4 w-24 rounded-[50%] bg-yellow-300/50 blur-[2px]" />
        </div>
        <Link
          href="/thyn"
          className="rounded-full bg-white px-4 py-1.5 text-[13px] font-medium text-gray-700 shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-colors hover:bg-yellow-50"
        >
          {t("goDecorate")}
        </Link>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <span className="text-[13px] font-medium text-gray-400">
          {t("ownedCount", { count: ownedItems.length })}
        </span>
        {ownedItems.length === 0 ? (
          <Message text={t("noOwned")} />
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {ownedItems.map((item) => (
              <ThynItemCard
                key={item.id}
                item={item}
                mode="closet"
                hideStatus
                selected={item.equipped}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function LoadMoreButton({
  onClick,
  isLoading,
  isError,
}: {
  onClick: () => void;
  isLoading: boolean;
  isError: boolean;
}) {
  const t = useTranslations("mypage.activity");
  return (
    <div className="flex flex-col items-center gap-2">
      {isError && !isLoading && (
        <span className="text-[12px] text-red-500">{t("loadMoreError")}</span>
      )}
      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        className="cursor-pointer rounded-full bg-gray-100 px-5 py-2 text-[13px] font-medium text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? t("loading") : t("loadMore")}
      </button>
    </div>
  );
}

function CommentHistory() {
  const t = useTranslations("mypage.activity");
  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGetMyComments();

  if (isLoading) return <Message text={t("loading")} />;
  // 더 보기 실패 시에도 isError가 true가 되므로, 첫 로딩 실패(data 없음)만 에러 화면을 보여준다.
  if (!data) return <Message text={t("commentError")} tone="error" />;

  const comments = uniqueBy(
    data.pages.flatMap((page) => page.content),
    (comment) => comment.id,
  );
  if (comments.length === 0) return <Message text={t("noComment")} />;

  return (
    <div className="flex flex-col gap-3">
      <span className="text-[13px] font-medium text-gray-400">
        {t("commentCount", { count: data.pages[0].totalElements })}
      </span>
      <ul className="flex flex-col gap-2">
        {comments.map((comment) => (
          <li key={comment.id}>
            <Link
              href={`/projects/${comment.projectId}`}
              className="flex flex-col gap-1.5 rounded-lg border border-gray-100 px-4 py-3 transition-colors hover:bg-gray-100"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-[13px] font-medium text-gray-500">
                  {comment.teamName} · {comment.projectName}
                </span>
                <span className="shrink-0 text-[12px] text-gray-400">
                  {formatTimestamp(comment.createdAt)}
                </span>
              </div>
              <p className="whitespace-pre-wrap break-words text-[14px] text-gray-800">
                {comment.content}
              </p>
              {comment.hidden && (
                <span className="text-[12px] font-medium text-red-500">
                  {t("hiddenComment")}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {hasNextPage && (
        <LoadMoreButton
          onClick={() => fetchNextPage()}
          isLoading={isFetchingNextPage}
          isError={isFetchNextPageError}
        />
      )}
    </div>
  );
}

function LikeHistory() {
  const t = useTranslations("mypage.activity");
  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGetMyLikedProjects();

  if (isLoading) return <Message text={t("loading")} />;
  // 더 보기 실패 시에도 isError가 true가 되므로, 첫 로딩 실패(data 없음)만 에러 화면을 보여준다.
  if (!data) return <Message text={t("likeError")} tone="error" />;

  const projects = uniqueBy(
    data.pages.flatMap((page) => page.content),
    (project) => project.projectId,
  );
  if (projects.length === 0) return <Message text={t("noLike")} />;

  return (
    <div className="flex flex-col gap-3">
      <span className="text-[13px] font-medium text-gray-400">
        {t("likedCount", { count: data.pages[0].totalElements })}
      </span>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {projects.map((project) => (
          <li key={project.projectId}>
            <Link
              href={`/projects/${project.projectId}`}
              className="flex items-center gap-3 rounded-lg border border-gray-100 p-3 transition-colors hover:bg-gray-100"
            >
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                <ProjectLogo
                  src={project.logo}
                  alt={project.projectName}
                  className="h-full w-full object-cover"
                  fallbackClassName="h-full w-full bg-white object-contain p-2"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[14px] font-medium text-gray-800">
                  {project.projectName}
                </span>
                <span className="truncate text-[12px] text-gray-500">
                  {project.teamName}
                </span>
                <span className="text-[12px] text-gray-400">
                  {t("likeCount", { count: project.likeCount })} ·{" "}
                  {formatTimestamp(project.likedAt)}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {hasNextPage && (
        <LoadMoreButton
          onClick={() => fetchNextPage()}
          isLoading={isFetchingNextPage}
          isError={isFetchNextPageError}
        />
      )}
    </div>
  );
}

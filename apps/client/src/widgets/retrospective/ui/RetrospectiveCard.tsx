import { useTranslations } from "next-intl";
import Link from "next/link";

import {
  CATEGORY_COLOR,
  getAuthorProfileHref,
  type ListRetrospectiveResponse,
} from "@/entities/retrospective";
import { CommentIcon, HeartIcon } from "@/shared/ui/EngagementIcons";

interface RetrospectiveCardProps {
  retrospective: ListRetrospectiveResponse;
  /** 목록 진입 시 카드가 순서대로 살짝 떠오르도록 지연 시간을 준다 */
  animationDelayMs?: number;
  /** 작성자 이름을 프로필 링크로 걸지 — 이미 그 사람의 프로필·마이페이지 안이면 false */
  linkAuthor?: boolean;
}

export default function RetrospectiveCard({
  retrospective,
  animationDelayMs = 0,
  linkAuthor = true,
}: RetrospectiveCardProps) {
  const t = useTranslations("retrospective.card");
  const tc = useTranslations("retrospective.category");
  const {
    title,
    summary,
    category,
    visibility,
    grade,
    projectId,
    teamName,
    tags,
    authorName,
    bookmarkCount,
    isBookmarked,
    createdAt,
    likeCount,
    liked,
    commentCount,
  } = retrospective;
  const authorHref = linkAuthor ? getAuthorProfileHref(retrospective) : null;

  return (
    <article
      style={{ animationDelay: `${animationDelayMs}ms` }}
      className="animate-fade-in-up flex h-full flex-col gap-3 rounded-[12px] border border-gray-200 bg-white p-4 transition-all duration-200 hover:-translate-y-1 hover:border-yellow-600 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
    >
      <Link
        href={`/retrospective/${retrospective.id}`}
        className="flex flex-1 cursor-pointer flex-col gap-3"
      >
        <div className="flex items-center gap-1.5">
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${CATEGORY_COLOR[category]}`}
          >
            {tc(category)}
          </span>
          {visibility === "PRIVATE" && (
            <span className="shrink-0 rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">
              {t("private")}
            </span>
          )}
        </div>

        <h2 className="line-clamp-2 text-[15px] font-semibold tracking-[-0.2px] text-gray-900">
          {title || t("untitled")}
        </h2>

        <p className="line-clamp-2 text-[13px] leading-relaxed text-gray-500">
          {summary || t("noContent")}
        </p>
      </Link>

      <div className="flex items-end justify-between gap-3 pt-1">
        <div className="min-w-0 text-[12px] text-gray-400">
          <p className="truncate">
            {authorHref ? (
              <Link
                href={authorHref}
                className="cursor-pointer font-medium text-gray-500 transition-colors hover:text-yellow-700 hover:underline"
              >
                {authorName}
              </Link>
            ) : (
              authorName
            )}{" "}
            · {t("grade", { grade })} · {createdAt.slice(0, 10)}
          </p>
          {teamName && projectId !== undefined && (
            <Link
              href={`/projects/${projectId}`}
              className="mt-1 block w-fit max-w-full cursor-pointer truncate text-[12px] font-medium text-gray-500 underline decoration-gray-300 underline-offset-2 transition-colors hover:text-yellow-700 hover:decoration-yellow-600"
            >
              {teamName}
            </Link>
          )}
          {!!tags?.length && (
            <p className="mt-1 truncate text-[11px] font-medium text-yellow-700">
              {tags.map((tag) => `#${tag}`).join(" ")}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2.5 text-[12px] text-gray-400">
          {likeCount !== undefined && (
            <span className="flex items-center gap-1">
              <HeartIcon
                filled={liked}
                className={`h-3.5 w-3.5 ${liked ? "text-yellow-600" : ""}`}
              />
              <span aria-hidden="true">{likeCount}</span>
              <span className="sr-only">
                {t("likeCount", { count: likeCount })}
              </span>
            </span>
          )}
          {commentCount !== undefined && (
            <span className="flex items-center gap-1">
              <CommentIcon className="h-3.5 w-3.5" />
              <span aria-hidden="true">{commentCount}</span>
              <span className="sr-only">
                {t("commentCount", { count: commentCount })}
              </span>
            </span>
          )}
          <span className="flex items-center gap-1">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-3.5 w-3.5"
              fill={isBookmarked ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 4h12v16l-6-4-6 4V4z" />
            </svg>
            {bookmarkCount}
          </span>
        </div>
      </div>
    </article>
  );
}

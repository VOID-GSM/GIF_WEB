import { useTranslations } from "next-intl";
import Link from "next/link";

import {
  CATEGORY_COLOR,
  getAuthorProfilePath,
  type ListRetrospectiveResponse,
} from "@/entities/retrospective";
import { CommentIcon, HeartIcon } from "@/shared/ui/EngagementIcons";

import RetrospectiveFillSummary from "./RetrospectiveFillSummary";
import RetrospectiveThumbnail from "./RetrospectiveThumbnail";

const VISIBLE_TAG_COUNT = 3;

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
    thumbnailUrl,
    hidden,
  } = retrospective;
  // 이미 그 사람의 프로필·마이페이지 안이면 자기 페이지로 가는 링크라 걸지 않는다
  const authorProfilePath = linkAuthor
    ? getAuthorProfilePath(retrospective)
    : null;

  return (
    <article
      style={{ animationDelay: `${animationDelayMs}ms` }}
      className="animate-fade-in-up flex h-full flex-col gap-3 rounded-[12px] border border-gray-200 bg-white p-4 transition-all duration-200 hover:-translate-y-1 hover:border-yellow-600 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
    >
      <Link
        href={`/retrospective/${retrospective.id}`}
        className="flex flex-1 cursor-pointer flex-col gap-3"
      >
        {thumbnailUrl && (
          <RetrospectiveThumbnail key={thumbnailUrl} src={thumbnailUrl} />
        )}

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
          {hidden && (
            <span className="shrink-0 rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600">
              {t("hidden")}
            </span>
          )}
          {/* 긴 제목은 끝이 서서히 투명해진다. 흐려지는 폭(24px)만큼 오른쪽 여백을 둬서
              다 들어가는 짧은 제목은 여백만 흐려지고 글자는 그대로 보인다. */}
          <h2
            title={title || undefined}
            className="min-w-0 overflow-hidden mask-r-from-[calc(100%-24px)] pr-6 text-[15px] font-semibold tracking-[-0.2px] whitespace-nowrap text-gray-900"
          >
            {title || t("untitled")}
          </h2>
        </div>

        {thumbnailUrl ? (
          <p className="line-clamp-2 text-[13px] leading-relaxed text-gray-500">
            {summary || t("noContent")}
          </p>
        ) : (
          <RetrospectiveFillSummary>
            {summary || t("noContent")}
          </RetrospectiveFillSummary>
        )}

        {/* 태그는 한 줄만: 카드 높이가 태그 수에 따라 들쭉날쭉하지 않게 앞 3개만 보이고 나머지는 +N으로 줄인다.
            본문보다 튀지 않도록 회색 톤으로 두고, mt-auto로 하단 메타 바로 위에 붙인다. */}
        {!!tags?.length && (
          <ul className="mt-auto flex min-w-0 items-center gap-1 overflow-hidden">
            {tags.slice(0, VISIBLE_TAG_COUNT).map((tag) => (
              <li
                key={tag}
                className="min-w-0 truncate rounded-[6px] bg-gray-100 px-1.5 py-0.5 text-[11px] font-medium text-gray-500"
              >
                #{tag}
              </li>
            ))}
            {tags.length > VISIBLE_TAG_COUNT && (
              <li className="shrink-0 px-0.5 text-[11px] font-medium text-gray-400">
                +{tags.length - VISIBLE_TAG_COUNT}
              </li>
            )}
          </ul>
        )}
      </Link>

      <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
        <div className="flex min-w-0 items-center gap-1.5 text-[12px] text-gray-400">
          {authorProfilePath ? (
            <Link
              href={authorProfilePath}
              className="shrink-0 cursor-pointer font-medium text-gray-600 transition-colors hover:text-gray-900 hover:underline hover:underline-offset-2"
            >
              {authorName}
            </Link>
          ) : (
            <span className="shrink-0 font-medium text-gray-600">
              {authorName}
            </span>
          )}
          <span className="shrink-0">
            · {t("grade", { grade })} · {createdAt.slice(0, 10)}
          </span>
          {teamName && projectId !== undefined && (
            <>
              <span aria-hidden="true" className="shrink-0">
                ·
              </span>
              <Link
                href={`/projects/${projectId}`}
                className="min-w-0 cursor-pointer truncate font-medium text-gray-500 underline decoration-gray-300 underline-offset-2 transition-colors hover:text-gray-900 hover:decoration-yellow-600"
              >
                {teamName}
              </Link>
            </>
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

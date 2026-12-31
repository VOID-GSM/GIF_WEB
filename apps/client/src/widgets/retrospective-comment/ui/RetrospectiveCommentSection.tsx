"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import {
  RETROSPECTIVE_COMMENT_MAX_LENGTH,
  useCreateRetrospectiveComment,
  useDeleteRetrospectiveComment,
  useGetRetrospectiveComments,
  useToggleRetrospectiveCommentLike,
  type RetrospectiveComment,
} from "@/entities/retrospective";
import { canViewProfile } from "@/entities/user";
import { HeartIcon } from "@/shared/ui/EngagementIcons";
import { formatRelativeTime, uniqueBy } from "@/shared/utils";

import CommentReportModal from "./CommentReportModal";

interface RetrospectiveCommentSectionProps {
  retrospectiveId: number;
  /** 상세 응답의 댓글 수 — 목록 첫 페이지가 오기 전 제목에 쓴다 */
  commentCount?: number;
}

function CommentForm({ retrospectiveId }: { retrospectiveId: number }) {
  const t = useTranslations("retrospective.reaction.comment");
  const createComment = useCreateRetrospectiveComment(retrospectiveId);
  const [content, setContent] = useState("");

  const trimmed = content.trim();
  const canSubmit = trimmed.length > 0 && !createComment.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    createComment.mutate(trimmed, { onSuccess: () => setContent("") });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-[12px] border border-gray-200 bg-white px-4 py-3 transition-colors focus-within:border-yellow-600"
    >
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={RETROSPECTIVE_COMMENT_MAX_LENGTH}
        rows={3}
        placeholder={t("placeholder")}
        aria-label={t("inputLabel")}
        className="w-full resize-none bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
      />
      <div className="flex items-center justify-end gap-3">
        <span className="text-xs text-gray-500">
          {content.length}/{RETROSPECTIVE_COMMENT_MAX_LENGTH}
        </span>
        <button
          type="submit"
          disabled={!canSubmit}
          className="cursor-pointer rounded-full bg-yellow-600 px-5 py-1.5 text-sm font-semibold text-gray-900 transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-40"
        >
          {createComment.isPending ? t("submitting") : t("submit")}
        </button>
      </div>
    </form>
  );
}

interface CommentItemProps {
  retrospectiveId: number;
  comment: RetrospectiveComment;
  onReport: (commentId: number) => void;
}

// 댓글 한 줄 — 본인 댓글은 2단계(삭제 → 확인/취소)로 삭제하고, 남의 댓글은 신고할 수 있다.
function CommentItem({ retrospectiveId, comment, onReport }: CommentItemProps) {
  const t = useTranslations("retrospective.reaction.comment");
  const locale = useLocale();
  const deleteComment = useDeleteRetrospectiveComment(retrospectiveId);
  const toggleLike = useToggleRetrospectiveCommentLike(retrospectiveId);
  const [confirming, setConfirming] = useState(false);
  const { author } = comment;
  const authorName = author.name ?? t("unknown");
  // 내 댓글은 마이페이지로, 선생님은 프로필이 없어 링크를 걸지 않는다
  const authorHref = comment.isMine
    ? "/mypage"
    : canViewProfile(author.accountType)
      ? `/users/${author.id}`
      : null;

  const avatar = author.profileImage ? (
    // 프로필 이미지는 외부 URL이라 next/image 대신 img 사용
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={author.profileImage}
      alt={authorName}
      className="h-9 w-9 shrink-0 rounded-full object-cover"
    />
  ) : (
    <div
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow-100 text-sm font-semibold text-yellow-800"
    >
      {author.name?.charAt(0) ?? "?"}
    </div>
  );

  return (
    <li className="flex gap-3 py-4">
      {authorHref ? (
        <Link
          href={authorHref}
          aria-label={t("viewProfile", { name: authorName })}
          className="shrink-0 self-start rounded-full transition-opacity hover:opacity-80"
        >
          {avatar}
        </Link>
      ) : (
        <div className="shrink-0 self-start">{avatar}</div>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          {authorHref ? (
            <Link
              href={authorHref}
              className="truncate text-sm font-semibold text-gray-900 hover:underline"
            >
              {authorName}
            </Link>
          ) : (
            <span className="truncate text-sm font-semibold text-gray-900">
              {authorName}
            </span>
          )}
          <time
            dateTime={comment.createdAt}
            className="shrink-0 text-xs text-gray-500"
          >
            {formatRelativeTime(comment.createdAt, locale)}
          </time>

          <div className="ml-auto flex shrink-0 items-center gap-2 text-xs">
            {comment.isMine ? (
              confirming ? (
                <>
                  <span className="text-gray-500">{t("deleteConfirm")}</span>
                  <button
                    type="button"
                    disabled={deleteComment.isPending}
                    onClick={() =>
                      deleteComment.mutate(comment.id, {
                        onSettled: () => setConfirming(false),
                      })
                    }
                    className="cursor-pointer font-semibold text-red-600 disabled:cursor-default disabled:opacity-50"
                  >
                    {t("confirm")}
                  </button>
                  <button
                    type="button"
                    disabled={deleteComment.isPending}
                    onClick={() => setConfirming(false)}
                    className="cursor-pointer text-gray-500 hover:text-gray-700"
                  >
                    {t("cancel")}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  className="cursor-pointer text-gray-500 hover:text-gray-700"
                >
                  {t("delete")}
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={() => onReport(comment.id)}
                className="cursor-pointer text-gray-500 hover:text-red-600"
              >
                {t("report")}
              </button>
            )}
          </div>
        </div>
        <p className="whitespace-pre-wrap break-words text-sm text-gray-800">
          {comment.content}
        </p>
        <button
          type="button"
          onClick={() => toggleLike.mutate(comment)}
          disabled={toggleLike.isPending}
          aria-pressed={comment.liked}
          aria-label={comment.liked ? t("unlike") : t("like")}
          className={`mt-1 flex w-fit cursor-pointer items-center gap-1 text-xs tabular-nums transition-colors disabled:cursor-default ${
            comment.liked
              ? "text-yellow-700"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <HeartIcon
            filled={comment.liked}
            className={`h-3.5 w-3.5 ${comment.liked ? "text-yellow-600" : ""}`}
          />
          {comment.likeCount.toLocaleString()}
        </button>
      </div>
    </li>
  );
}

// 회고록 댓글 — 재학생·선생님만 쓸 수 있다 (외부 사용자는 상세 화면에서 이 영역을 그리지 않는다).
export default function RetrospectiveCommentSection({
  retrospectiveId,
  commentCount,
}: RetrospectiveCommentSectionProps) {
  const t = useTranslations("retrospective.reaction.comment");
  const [reportingId, setReportingId] = useState<number | null>(null);
  const {
    data,
    isPending,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetRetrospectiveComments(retrospectiveId);

  // 커서 방식이라 중복이 없어야 하지만, 작성 직후 다시 불러오는 사이에 겹칠 수 있어 id 로 한 번 거른다.
  const comments = uniqueBy(
    data?.pages.flatMap((page) => page.content) ?? [],
    (comment) => comment.id,
  );
  const total = data?.pages[0]?.totalElements ?? commentCount ?? 0;

  const renderList = () => {
    if (isPending) {
      return (
        <p className="py-8 text-center text-sm text-gray-500">{t("loading")}</p>
      );
    }
    if (isError) {
      return (
        <p className="py-8 text-center text-sm text-gray-500">
          {t("loadError")}
        </p>
      );
    }
    if (comments.length === 0) {
      return (
        <p className="py-8 text-center text-sm text-gray-500">{t("empty")}</p>
      );
    }
    return (
      <ul className="divide-y divide-gray-200">
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            retrospectiveId={retrospectiveId}
            comment={comment}
            onReport={setReportingId}
          />
        ))}
      </ul>
    );
  };

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-[16px] font-semibold text-gray-900">
        {t.rich("count", {
          count: total.toLocaleString(),
          hl: (chunks) => <span className="text-yellow-700">{chunks}</span>,
        })}
      </h2>

      <CommentForm retrospectiveId={retrospectiveId} />

      {renderList()}

      {hasNextPage && (
        <button
          type="button"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
          className="mx-auto cursor-pointer rounded-full border border-gray-200 px-6 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-default disabled:opacity-50"
        >
          {isFetchingNextPage ? t("loadingMore") : t("more")}
        </button>
      )}

      {reportingId !== null && (
        <CommentReportModal
          retrospectiveId={retrospectiveId}
          commentId={reportingId}
          onClose={() => setReportingId(null)}
        />
      )}
    </section>
  );
}

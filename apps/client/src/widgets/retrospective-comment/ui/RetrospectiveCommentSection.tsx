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

  const submit = () => {
    if (!canSubmit) return;
    // 요청 중에 이어 쓴 내용은 지우지 않는다. 보낸 내용 그대로일 때만 비운다.
    createComment.mutate(trimmed, {
      onSuccess: () =>
        setContent((current) => (current.trim() === trimmed ? "" : current)),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit();
  };

  // Enter 는 등록, Shift+Enter 는 줄바꿈.
  // 한글 조합 중의 Enter 는 글자 확정용이라 등록하지 않는다 (마지막 글자가 남아 두 번 등록되는 것 방지).
  // Safari 는 조합이 끝난 뒤에 Enter keydown 을 보내 isComposing 이 false 이므로 keyCode 229 도 함께 본다.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey) return;
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    submit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 rounded-[10px] border border-gray-200 bg-white py-2 pr-2 pl-3 transition-colors focus-within:border-yellow-600"
    >
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        maxLength={RETROSPECTIVE_COMMENT_MAX_LENGTH}
        rows={1}
        placeholder={t("placeholder")}
        aria-label={t("inputLabel")}
        // 내용에 맞춰 높이가 늘어난다 (Shift+Enter 줄바꿈 포함), 최대 6줄 정도
        className="field-sizing-content max-h-[132px] min-h-[22px] flex-1 resize-none self-center bg-transparent text-[13px] leading-[22px] text-gray-900 outline-none placeholder:text-gray-400"
      />
      <div className="flex shrink-0 items-center gap-2">
        {content.length > 0 && (
          <span className="text-[11px] tabular-nums text-gray-400">
            {content.length}/{RETROSPECTIVE_COMMENT_MAX_LENGTH}
          </span>
        )}
        <button
          type="submit"
          disabled={!canSubmit}
          className="cursor-pointer rounded-full bg-yellow-600 px-3 py-1 text-[12px] font-semibold text-gray-900 transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-40"
        >
          {createComment.isPending ? t("submitting") : t("submit")}
        </button>
      </div>
    </form>
  );
}

// 프로필 이미지 — 주소가 깨졌으면 이름 첫 글자로 대신한다.
function Avatar({ src, name }: { src: string | null; name: string | null }) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      // 프로필 이미지는 외부 URL이라 next/image 대신 img 사용
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        onError={() => setFailed(true)}
        className="h-7 w-7 shrink-0 rounded-full bg-gray-100 object-cover"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-yellow-100 text-[12px] font-semibold text-yellow-800"
    >
      {name?.charAt(0) ?? "?"}
    </div>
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

  const avatar = <Avatar src={author.profileImage} name={author.name} />;

  return (
    <li className="flex gap-2.5 py-3">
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

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-1.5">
          {authorHref ? (
            <Link
              href={authorHref}
              className="truncate text-[13px] font-semibold text-gray-900 hover:underline"
            >
              {authorName}
            </Link>
          ) : (
            <span className="truncate text-[13px] font-semibold text-gray-900">
              {authorName}
            </span>
          )}
          <time
            dateTime={comment.createdAt}
            className="shrink-0 text-[11px] text-gray-400"
          >
            {formatRelativeTime(comment.createdAt, locale)}
          </time>
        </div>

        <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-gray-800">
          {comment.content}
        </p>

        <div className="mt-0.5 flex items-center gap-3 text-[11px]">
          <button
            type="button"
            onClick={() => toggleLike.mutate(comment)}
            disabled={toggleLike.isPending}
            aria-pressed={comment.liked}
            aria-label={comment.liked ? t("unlike") : t("like")}
            className={`flex cursor-pointer items-center gap-1 tabular-nums transition-colors disabled:cursor-default ${
              comment.liked
                ? "text-yellow-700"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <HeartIcon
              filled={comment.liked}
              className={`h-3 w-3 ${comment.liked ? "text-yellow-600" : ""}`}
            />
            {comment.likeCount > 0 && comment.likeCount.toLocaleString()}
          </button>

          {comment.isMine ? (
            confirming ? (
              <span className="flex items-center gap-2">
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
                  className="cursor-pointer text-gray-400 hover:text-gray-600"
                >
                  {t("cancel")}
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="cursor-pointer text-gray-400 hover:text-gray-600"
              >
                {t("delete")}
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => onReport(comment.id)}
              className="cursor-pointer text-gray-400 hover:text-red-600"
            >
              {t("report")}
            </button>
          )}
        </div>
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
    isFetchNextPageError,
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
        <p className="py-6 text-center text-[13px] text-gray-400">
          {t("loading")}
        </p>
      );
    }
    // 이미 불러온 댓글이 있으면 재조회·더보기가 실패해도 목록은 그대로 둔다
    if (isError && !data) {
      return (
        <p className="py-6 text-center text-[13px] text-gray-400">
          {t("loadError")}
        </p>
      );
    }
    if (comments.length === 0) {
      return (
        <p className="py-6 text-center text-[13px] text-gray-400">
          {t("empty")}
        </p>
      );
    }
    return (
      <ul className="divide-y divide-gray-100">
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
    <section className="flex flex-col gap-3">
      <h2 className="text-[14px] font-semibold text-gray-900">
        {t.rich("count", {
          count: total.toLocaleString(),
          hl: (chunks) => <span className="text-yellow-700">{chunks}</span>,
        })}
      </h2>

      <CommentForm retrospectiveId={retrospectiveId} />

      {renderList()}

      {isFetchNextPageError && !isFetchingNextPage && (
        <p className="text-center text-[12px] text-red-500">
          {t("loadMoreError")}
        </p>
      )}

      {hasNextPage && (
        <button
          type="button"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
          className="mx-auto cursor-pointer rounded-full border border-gray-200 px-4 py-1.5 text-[12px] font-medium text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-default disabled:opacity-50"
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

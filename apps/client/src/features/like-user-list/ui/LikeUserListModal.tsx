"use client";

import Link from "next/link";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import type {
  InfiniteData,
  UseInfiniteQueryResult,
} from "@tanstack/react-query";

import type { LikeUser, LikeUserPageResponse } from "@/entities/engagement";
import { canViewProfile, useGetCurrentUser } from "@/entities/user";
import ProfileAvatar from "@/shared/ui/ProfileAvatar";
import { formatRelativeTime, uniqueBy } from "@/shared/utils";

export type LikeUserListQuery = UseInfiniteQueryResult<
  InfiniteData<LikeUserPageResponse>
>;

interface LikeUserListModalProps {
  query: LikeUserListQuery;
  onClose: () => void;
}

// 한 줄 — 나는 마이페이지로, 선생님·알 수 없는 사용자는 프로필이 없어 링크를 걸지 않는다.
function LikeUserItem({ user, myId }: { user: LikeUser; myId?: number }) {
  const t = useTranslations("likeUsers");
  const locale = useLocale();
  const name = user.name ?? t("unknown");
  const isMe = myId !== undefined && user.userId === myId;
  const href = isMe
    ? "/mypage"
    : canViewProfile(user.accountType)
      ? `/users/${user.userId}`
      : null;

  const content = (
    <>
      <ProfileAvatar src={user.profileImage} className="h-8 w-8" />
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <span className="truncate text-[13px] font-semibold text-gray-900">
          {name}
        </span>
        {isMe && (
          <span className="shrink-0 text-[11px] text-gray-400">{t("me")}</span>
        )}
        {user.accountType === "TEACHER" && (
          <span className="shrink-0 rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
            {t("teacher")}
          </span>
        )}
      </span>
      <time
        dateTime={user.likedAt}
        className="shrink-0 text-[11px] text-gray-400"
      >
        {formatRelativeTime(user.likedAt, locale)}
      </time>
    </>
  );

  return (
    <li>
      {href ? (
        <Link
          href={href}
          aria-label={t("viewProfile", { name })}
          className="flex items-center gap-2.5 rounded-[10px] px-2 py-2 transition-colors hover:bg-gray-100"
        >
          {content}
        </Link>
      ) : (
        <div className="flex items-center gap-2.5 px-2 py-2">{content}</div>
      )}
    </li>
  );
}

// 좋아요한 사람 목록 — 프로젝트(팀원)·회고록(작성자)·댓글(댓글 작성자)이 같은 모양으로 쓴다.
// 목록을 고르는 훅은 감싸는 컴포넌트가 정하고, 이 모달은 받은 쿼리 결과만 그린다.
export default function LikeUserListModal({
  query,
  onClose,
}: LikeUserListModalProps) {
  const t = useTranslations("likeUsers");
  const { data: me } = useGetCurrentUser();
  const {
    data,
    isPending,
    isError,
    isFetching,
    isFetchNextPageError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = query;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // 열려 있는 동안 뒤 화면이 스크롤되지 않게 한다.
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  // 페이지 방식이라 넘기는 사이에 새 좋아요가 생기면 앞 페이지 항목이 밀려 겹칠 수 있어 한 번 거른다.
  const users = uniqueBy(
    data?.pages.flatMap((page) => page.content) ?? [],
    (user) => user.userId,
  );
  const total = data?.pages[0]?.totalElements;

  const renderList = () => {
    if (isPending) {
      return (
        <p className="py-8 text-center text-[13px] text-gray-400">
          {t("loading")}
        </p>
      );
    }
    if (isError && !data) {
      return (
        <p className="py-8 text-center text-[13px] text-gray-400">
          {t("loadError")}
        </p>
      );
    }
    if (users.length === 0) {
      return (
        <p className="py-8 text-center text-[13px] text-gray-400">
          {t("empty")}
        </p>
      );
    }
    return (
      <ul className="flex flex-col">
        {users.map((user) => (
          <LikeUserItem key={user.userId} user={user} myId={me?.id} />
        ))}
      </ul>
    );
  };

  // 상세 본문(애니메이션 transform·stacking context) 안에서 그리면 본문 기준으로 배치되므로 body 로 띄운다.
  return createPortal(
    <div
      className="animate-fade-in fixed inset-0 z-[200] flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="like-user-list-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in flex max-h-[min(560px,80dvh)] w-full max-w-[360px] flex-col rounded-[14px] bg-white"
      >
        <div className="flex items-center justify-between gap-2 border-b border-gray-100 px-5 py-4">
          <h2
            id="like-user-list-title"
            className="flex items-center gap-1.5 text-[15px] font-semibold text-gray-900"
          >
            {t("title")}
            {total !== undefined && (
              <span className="text-[13px] font-medium text-yellow-700 tabular-nums">
                {t("count", { count: total.toLocaleString() })}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="-mr-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-2">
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
              // 다시 열어 최신화하는 중에 누르면 fetchNextPage 가 그 재조회를 취소하므로 함께 막는다
              disabled={isFetching}
              className="mx-auto mb-2 cursor-pointer rounded-full border border-gray-200 px-4 py-1.5 text-[12px] font-medium text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-default disabled:opacity-50"
            >
              {isFetchingNextPage ? t("loadingMore") : t("more")}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

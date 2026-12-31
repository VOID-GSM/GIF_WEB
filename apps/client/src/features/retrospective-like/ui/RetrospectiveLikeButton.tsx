"use client";

import { useTranslations } from "next-intl";

import { useToggleRetrospectiveLike } from "@/entities/retrospective";
import { HeartIcon } from "@/shared/ui/EngagementIcons";

interface RetrospectiveLikeButtonProps {
  retrospectiveId: number;
  liked: boolean;
  likeCount: number;
  /** 외부 사용자처럼 반응 API를 쓸 수 없으면 개수만 보여준다 */
  disabled?: boolean;
  /** 주면 숫자를 눌러 좋아요한 사람 목록을 연다 (작성자 전용). 하트는 그대로 토글 */
  onShowLikeUsers?: () => void;
}

// 회고록 좋아요 토글 — 요청 중에는 막아 연타로 토글이 어긋나지 않게 한다.
export default function RetrospectiveLikeButton({
  retrospectiveId,
  liked,
  likeCount,
  disabled = false,
  onShowLikeUsers,
}: RetrospectiveLikeButtonProps) {
  const t = useTranslations("retrospective.reaction");
  const tLikeUsers = useTranslations("likeUsers");
  const toggle = useToggleRetrospectiveLike(retrospectiveId);

  const tone = liked
    ? "border-yellow-600 bg-yellow-50 text-yellow-700"
    : "border-gray-200 bg-white text-gray-500";
  const heart = (
    <HeartIcon
      filled={liked}
      className={`h-3.5 w-3.5 ${liked ? "text-yellow-600" : ""}`}
    />
  );

  // 숫자로 목록을 여는 경우 — 한 알약 안에서 하트(토글)와 숫자(목록)를 나눠 누른다.
  if (onShowLikeUsers && !disabled) {
    return (
      <div
        className={`flex shrink-0 items-center overflow-hidden rounded-full border text-[12px] font-medium tabular-nums ${tone}`}
      >
        <button
          type="button"
          onClick={() => toggle.mutate()}
          disabled={toggle.isPending}
          aria-pressed={liked}
          aria-label={liked ? t("unlike") : t("like")}
          className="flex cursor-pointer items-center py-1 pr-1 pl-2.5 transition-colors enabled:hover:bg-gray-900/5 disabled:cursor-default"
        >
          {heart}
        </button>
        <button
          type="button"
          onClick={onShowLikeUsers}
          // 토글이 서버에 반영되기 전에 열면 방금 누른 좋아요가 목록에서 어긋나므로 끝날 때까지 막는다
          disabled={toggle.isPending}
          aria-label={tLikeUsers("openLabel", { count: likeCount })}
          title={tLikeUsers("open")}
          className="cursor-pointer py-1 pr-2.5 pl-1 underline-offset-2 transition-colors enabled:hover:bg-gray-900/5 enabled:hover:underline disabled:cursor-default"
        >
          {likeCount.toLocaleString()}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle.mutate()}
      disabled={disabled || toggle.isPending}
      aria-pressed={disabled ? undefined : liked}
      aria-label={
        disabled
          ? t("likeCount", { count: likeCount })
          : liked
            ? t("unlike")
            : t("like")
      }
      className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-medium tabular-nums transition-all duration-150 enabled:cursor-pointer enabled:hover:scale-105 enabled:active:brightness-95 disabled:cursor-default ${tone} ${
        liked
          ? ""
          : "enabled:hover:border-gray-300 enabled:hover:text-gray-700"
      }`}
    >
      {heart}
      {likeCount.toLocaleString()}
    </button>
  );
}

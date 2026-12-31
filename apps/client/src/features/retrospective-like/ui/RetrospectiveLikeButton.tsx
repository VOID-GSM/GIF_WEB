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
}

// 회고록 좋아요 토글 — 요청 중에는 막아 연타로 토글이 어긋나지 않게 한다.
export default function RetrospectiveLikeButton({
  retrospectiveId,
  liked,
  likeCount,
  disabled = false,
}: RetrospectiveLikeButtonProps) {
  const t = useTranslations("retrospective.reaction");
  const toggle = useToggleRetrospectiveLike(retrospectiveId);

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
      className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-medium tabular-nums transition-all duration-150 enabled:cursor-pointer enabled:hover:scale-105 enabled:active:brightness-95 disabled:cursor-default ${
        liked
          ? "border-yellow-600 bg-yellow-50 text-yellow-700"
          : "border-gray-200 bg-white text-gray-500 enabled:hover:border-gray-300 enabled:hover:text-gray-700"
      }`}
    >
      <HeartIcon
        filled={liked}
        className={`h-3.5 w-3.5 ${liked ? "text-yellow-600" : ""}`}
      />
      {likeCount.toLocaleString()}
    </button>
  );
}

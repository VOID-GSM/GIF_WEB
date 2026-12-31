"use client";

import { useTranslations } from "next-intl";
import { useToggleProjectLike } from "@/entities/engagement";
import { useRequireLogin } from "@/features/auth-guard";
import { HeartIcon } from "@/shared/ui/EngagementIcons";

interface LikeButtonProps {
  projectId: number;
  // null: 서버가 좋아요 여부를 내려주지 않음 — 잘못된 POST/DELETE 를 막기 위해 비활성화
  isLiked: boolean | null;
  likeCount: number;
  /** 주면 숫자를 눌러 좋아요한 사람 목록을 연다 (팀원 전용). 하트는 그대로 토글 */
  onShowLikeUsers?: () => void;
}

// 좋아요 토글 — 비로그인이면 로그인 후 현재 페이지로 돌아온다.
export default function LikeButton({
  projectId,
  isLiked,
  likeCount,
  onShowLikeUsers,
}: LikeButtonProps) {
  const t = useTranslations("project.like");
  const tLikeUsers = useTranslations("likeUsers");
  const requireLogin = useRequireLogin();
  const toggle = useToggleProjectLike(projectId);
  const isUnknown = isLiked === null;

  const handleToggle = () => {
    if (isLiked === null) return;
    requireLogin(() => toggle.mutate(isLiked));
  };

  const tone = isLiked
    ? "border-yellow-600 bg-yellow-50 text-yellow-800 dark:text-yellow-300"
    : "border-gray-200 text-gray-600";
  const heart = (
    <HeartIcon
      filled={isLiked === true}
      className={`h-4 w-4 ${isLiked ? "text-yellow-600" : ""}`}
    />
  );

  // 숫자로 목록을 여는 경우 — 한 알약 안에서 하트(토글)와 숫자(목록)를 나눠 누른다.
  if (onShowLikeUsers) {
    return (
      <div
        className={`flex h-9 items-center overflow-hidden rounded-full border text-[13px] font-semibold tabular-nums transition-colors ${tone}`}
      >
        <button
          type="button"
          onClick={handleToggle}
          disabled={toggle.isPending || isUnknown}
          aria-pressed={isLiked ?? undefined}
          aria-label={isLiked ? t("unlike") : t("like")}
          className="flex h-full cursor-pointer items-center pr-1.5 pl-3.5 transition-colors enabled:hover:bg-gray-900/5 disabled:cursor-default"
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
          className="flex h-full cursor-pointer items-center pr-3.5 pl-1.5 underline-offset-2 transition-colors enabled:hover:bg-gray-900/5 enabled:hover:underline disabled:cursor-default"
        >
          {likeCount.toLocaleString()}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={toggle.isPending || isUnknown}
      aria-pressed={isLiked ?? undefined}
      aria-label={isLiked ? t("unlike") : t("like")}
      className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold tabular-nums transition-colors disabled:cursor-default ${tone} ${
        isLiked ? "" : "hover:bg-gray-100"
      }`}
    >
      {heart}
      <span>{likeCount.toLocaleString()}</span>
    </button>
  );
}

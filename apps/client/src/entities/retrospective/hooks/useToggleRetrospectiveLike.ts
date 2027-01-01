"use client";

import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { toggleRetrospectiveLike } from "../api/retrospectiveEngagementApi";
import { updateRetrospectiveReaction } from "../model/cache";
import { retrospectiveQueryKeys } from "../model/queryKeys";
import type { DetailRetrospectiveResponse } from "../model/type";

// 좋아요 토글 — 누르는 즉시 상세 화면에 반영하고, 응답이 오면 서버 값으로 맞춘다.
// 화면에서는 요청 중 버튼을 막아 연타로 토글이 어긋나지 않게 한다.
export function useToggleRetrospectiveLike(id: number) {
  const t = useTranslations("retrospective.reaction.toast");
  const queryClient = useQueryClient();
  const detailKey = retrospectiveQueryKeys.detail(id);

  return useMutation({
    mutationFn: () => toggleRetrospectiveLike(id),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: detailKey, exact: true });
      const previous =
        queryClient.getQueryData<DetailRetrospectiveResponse>(detailKey);

      if (previous) {
        const liked = previous.liked ?? false;
        queryClient.setQueryData<DetailRetrospectiveResponse>(detailKey, {
          ...previous,
          liked: !liked,
          likeCount: Math.max(0, (previous.likeCount ?? 0) + (liked ? -1 : 1)),
        });
      }

      return { previous };
    },
    // 응답 필드가 빠지면 낙관적으로 바꾼 값을 그대로 둔다.
    onSuccess: ({ liked, likes }, _variables, context) => {
      const wasLiked = context?.previous?.liked ?? false;
      const nextLiked = liked ?? !wasLiked;
      const nextCount =
        likes ??
        Math.max(0, (context?.previous?.likeCount ?? 0) + (wasLiked ? -1 : 1));

      updateRetrospectiveReaction(queryClient, id, () => ({
        liked: nextLiked,
        likeCount: nextCount,
      }));
      queryClient.invalidateQueries({
        queryKey: retrospectiveQueryKeys.myActivity,
      });
    },
    // 요청 사이에 바뀐 북마크·댓글 수는 건드리지 않도록 좋아요 값만 되돌린다
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        const { liked, likeCount } = context.previous;
        queryClient.setQueryData<DetailRetrospectiveResponse>(
          detailKey,
          (current) => (current ? { ...current, liked, likeCount } : current),
        );
      }
      toast.error(t("likeError"));
    },
    // onMutate 의 cancelQueries 가 북마크 뒤 시작된 재조회를 끊을 수 있어서, 끝나면 상세를 다시 맞춘다
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: detailKey, exact: true }),
  });
}

"use client";

import { useTranslations } from "next-intl";
import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { toggleRetrospectiveCommentLike } from "../api/retrospectiveEngagementApi";
import { retrospectiveQueryKeys } from "../model/queryKeys";
import type {
  RetrospectiveComment,
  RetrospectiveCommentPageResponse,
} from "../model/type";

type CommentsData = InfiniteData<
  RetrospectiveCommentPageResponse,
  number | undefined
>;

// 댓글 좋아요 토글 — 댓글 목록 캐시에서 해당 댓글만 고친다.
export function useToggleRetrospectiveCommentLike(id: number) {
  const t = useTranslations("retrospective.reaction.toast");
  const queryClient = useQueryClient();
  const commentsKey = retrospectiveQueryKeys.comments(id);

  const updateComment = (
    commentId: number,
    updater: (comment: RetrospectiveComment) => RetrospectiveComment,
  ) => {
    queryClient.setQueryData<CommentsData>(commentsKey, (old) =>
      old
        ? {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              content: page.content.map((comment) =>
                comment.id === commentId ? updater(comment) : comment,
              ),
            })),
          }
        : old,
    );
  };

  return useMutation({
    mutationFn: (comment: RetrospectiveComment) =>
      toggleRetrospectiveCommentLike(id, comment.id),
    onMutate: async (comment) => {
      await queryClient.cancelQueries({ queryKey: commentsKey });
      updateComment(comment.id, (current) => ({
        ...current,
        liked: !comment.liked,
        likeCount: Math.max(0, comment.likeCount + (comment.liked ? -1 : 1)),
      }));
    },
    onSuccess: ({ liked, likes }, comment) => {
      updateComment(comment.id, (current) => ({
        ...current,
        liked: liked ?? current.liked,
        likeCount: likes ?? current.likeCount,
      }));
      queryClient.invalidateQueries({
        queryKey: retrospectiveQueryKeys.myActivity,
      });
    },
    onError: (_error, comment) => {
      updateComment(comment.id, (current) => ({
        ...current,
        liked: comment.liked,
        likeCount: comment.likeCount,
      }));
      toast.error(t("commentLikeError"));
    },
    // onMutate 의 cancelQueries 가 등록·삭제 뒤 시작된 재조회를 끊을 수 있어서, 끝나면 목록을 다시 맞춘다
    onSettled: () => queryClient.invalidateQueries({ queryKey: commentsKey }),
  });
}

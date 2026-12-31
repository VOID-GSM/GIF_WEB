"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { hideRetrospectiveComment } from "../api/retrospectiveCommentApi";
import {
  retrospectiveCommentMutationKeys,
  retrospectiveCommentQueryKeys,
} from "../model/queryKeys";

export function useHideRetrospectiveComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: retrospectiveCommentMutationKeys.hide,
    mutationFn: hideRetrospectiveComment,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: retrospectiveCommentQueryKeys.all,
      });
      toast.success("댓글을 숨겼습니다.");
    },
    onError: () => {
      toast.error("댓글 숨김에 실패했습니다.");
    },
  });
}

"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { unhideRetrospectiveComment } from "../api/retrospectiveCommentApi";
import {
  retrospectiveCommentMutationKeys,
  retrospectiveCommentQueryKeys,
} from "../model/queryKeys";

export function useUnhideRetrospectiveComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: retrospectiveCommentMutationKeys.unhide,
    mutationFn: unhideRetrospectiveComment,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: retrospectiveCommentQueryKeys.all,
      });
      toast.success("댓글 숨김을 해제했습니다.");
    },
    onError: () => {
      toast.error("댓글 숨김 해제에 실패했습니다.");
    },
  });
}

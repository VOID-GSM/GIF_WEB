"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { deleteRetrospectiveComment } from "../api/retrospectiveCommentApi";
import {
  retrospectiveCommentMutationKeys,
  retrospectiveCommentQueryKeys,
} from "../model/queryKeys";

export function useDeleteRetrospectiveComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: retrospectiveCommentMutationKeys.delete,
    mutationFn: deleteRetrospectiveComment,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: retrospectiveCommentQueryKeys.all,
      });
      toast.success("댓글을 삭제했습니다.");
    },
    onError: () => {
      toast.error("댓글 삭제에 실패했습니다.");
    },
  });
}

"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { retrospectiveCommentQueryKeys } from "@/entities/retrospective-comment";

import { deleteRetrospective } from "../api/retrospectiveReportApi";
import { handleModerateError } from "../lib/moderateError";
import {
  retrospectiveReportMutationKeys,
  retrospectiveReportQueryKeys,
} from "../model/queryKeys";

export function useDeleteRetrospective() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: retrospectiveReportMutationKeys.delete,
    mutationFn: deleteRetrospective,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: retrospectiveReportQueryKeys.all,
      });
      // 글을 지우면 그 글의 댓글과 댓글 신고도 함께 지워진다.
      queryClient.invalidateQueries({
        queryKey: retrospectiveCommentQueryKeys.all,
      });
      toast.success("회고록을 삭제했습니다.");
    },
    onError: (error) =>
      handleModerateError(error, queryClient, "회고록 삭제에 실패했습니다."),
  });
}

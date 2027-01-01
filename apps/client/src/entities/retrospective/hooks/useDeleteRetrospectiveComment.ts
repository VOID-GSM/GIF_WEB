"use client";

import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { deleteRetrospectiveComment } from "../api/retrospectiveEngagementApi";
import { getErrorStatus } from "../lib/getErrorStatus";
import { changeCommentCount } from "../model/cache";
import { retrospectiveQueryKeys } from "../model/queryKeys";

export function useDeleteRetrospectiveComment(id: number) {
  const t = useTranslations("retrospective.reaction.toast");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: number) =>
      deleteRetrospectiveComment(id, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: retrospectiveQueryKeys.comments(id),
      });
      queryClient.invalidateQueries({
        queryKey: retrospectiveQueryKeys.myActivity,
      });
      changeCommentCount(queryClient, id, -1);
      toast.success(t("commentDeleted"));
    },
    onError: (error) => {
      toast.error(
        getErrorStatus(error) === 403
          ? t("commentDeleteForbidden")
          : t("commentDeleteError"),
      );
    },
  });
}

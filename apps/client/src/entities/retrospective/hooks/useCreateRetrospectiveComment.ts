"use client";

import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { createRetrospectiveComment } from "../api/retrospectiveEngagementApi";
import { getErrorStatus } from "../lib/getErrorStatus";
import { changeCommentCount } from "../model/cache";
import { retrospectiveQueryKeys } from "../model/queryKeys";

export function useCreateRetrospectiveComment(id: number) {
  const t = useTranslations("retrospective.reaction.toast");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: string) => createRetrospectiveComment(id, content),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: retrospectiveQueryKeys.comments(id),
      });
      queryClient.invalidateQueries({
        queryKey: retrospectiveQueryKeys.myActivity,
      });
      changeCommentCount(queryClient, id, 1);
      toast.success(t("commentCreated"));
    },
    onError: (error) => {
      toast.error(
        getErrorStatus(error) === 429
          ? t("commentRateLimit")
          : t("commentCreateError"),
      );
    },
  });
}

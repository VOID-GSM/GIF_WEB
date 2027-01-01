"use client";

import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { deleteRetrospective } from "../api/retrospectiveApi";
import { retrospectiveQueryKeys } from "../model/queryKeys";

export function useDeleteRetrospective() {
  const t = useTranslations("retrospective.toast");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRetrospective,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["retrospective"] });
      queryClient.invalidateQueries({
        queryKey: retrospectiveQueryKeys.myActivity,
      });
      toast.success(t("deleted"));
    },
    onError: () => toast.error(t("deleteError")),
  });
}

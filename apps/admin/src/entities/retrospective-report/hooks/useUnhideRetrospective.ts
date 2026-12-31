"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { unhideRetrospective } from "../api/retrospectiveReportApi";
import {
  retrospectiveReportMutationKeys,
  retrospectiveReportQueryKeys,
} from "../model/queryKeys";

export function useUnhideRetrospective() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: retrospectiveReportMutationKeys.unhide,
    mutationFn: unhideRetrospective,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: retrospectiveReportQueryKeys.all,
      });
      toast.success("회고록 숨김을 해제했습니다.");
    },
    onError: () => {
      toast.error("회고록 숨김 해제에 실패했습니다.");
    },
  });
}

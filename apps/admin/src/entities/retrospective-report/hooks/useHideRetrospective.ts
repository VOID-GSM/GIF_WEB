"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { hideRetrospective } from "../api/retrospectiveReportApi";
import {
  retrospectiveReportMutationKeys,
  retrospectiveReportQueryKeys,
} from "../model/queryKeys";

export function useHideRetrospective() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: retrospectiveReportMutationKeys.hide,
    mutationFn: hideRetrospective,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: retrospectiveReportQueryKeys.all,
      });
      toast.success("회고록을 숨겼습니다.");
    },
    onError: () => {
      toast.error("회고록 숨김에 실패했습니다.");
    },
  });
}

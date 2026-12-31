"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getReportedRetrospectiveComments } from "../api/retrospectiveCommentApi";
import { retrospectiveCommentQueryKeys } from "../model/queryKeys";
import type { GetReportedRetrospectiveCommentsParams } from "../model/type";

export function useGetReportedRetrospectiveComments(
  params: GetReportedRetrospectiveCommentsParams,
  enabled = true,
) {
  return useQuery({
    queryKey: retrospectiveCommentQueryKeys.reported(params),
    queryFn: () => getReportedRetrospectiveComments(params),
    enabled,
    // 페이지를 넘길 때 이전 목록을 유지해 깜빡임을 줄인다.
    placeholderData: keepPreviousData,
  });
}

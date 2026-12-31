"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getReportedRetrospectives } from "../api/retrospectiveReportApi";
import { retrospectiveReportQueryKeys } from "../model/queryKeys";
import type { GetReportedRetrospectivesParams } from "../model/type";

export function useGetReportedRetrospectives(
  params: GetReportedRetrospectivesParams,
  enabled = true,
) {
  return useQuery({
    queryKey: retrospectiveReportQueryKeys.reported(params),
    queryFn: () => getReportedRetrospectives(params),
    enabled,
    // 페이지를 넘길 때 이전 목록을 유지해 깜빡임을 줄인다.
    placeholderData: keepPreviousData,
  });
}

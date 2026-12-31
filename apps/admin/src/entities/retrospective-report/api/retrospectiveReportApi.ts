import { apiClient } from "@repo/lib";

import type {
  GetReportedRetrospectivesParams,
  ReportedRetrospectivePageResponse,
} from "../model/type";

// VOID 권한 계정만 호출할 수 있다 (다른 선생님은 403).
export const getReportedRetrospectives = async (
  params: GetReportedRetrospectivesParams,
): Promise<ReportedRetrospectivePageResponse> => {
  const { data } = await apiClient.get<ReportedRetrospectivePageResponse>(
    "/api/admin/retrospectives/reported",
    { params },
  );
  return data;
};

export const hideRetrospective = async (id: number): Promise<void> => {
  await apiClient.patch<void>(`/api/admin/retrospectives/${id}/hide`);
};

export const unhideRetrospective = async (id: number): Promise<void> => {
  await apiClient.patch<void>(`/api/admin/retrospectives/${id}/unhide`);
};

// 북마크·좋아요·댓글·신고 내역까지 함께 지우며 되돌릴 수 없다.
export const deleteRetrospective = async (id: number): Promise<void> => {
  await apiClient.delete<void>(`/api/admin/retrospectives/${id}`);
};

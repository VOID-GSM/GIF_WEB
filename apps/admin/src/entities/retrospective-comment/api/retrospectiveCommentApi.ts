import { apiClient } from "@repo/lib";

import type {
  GetReportedRetrospectiveCommentsParams,
  ReportedRetrospectiveCommentPageResponse,
} from "../model/type";

// VOID 권한 계정만 호출할 수 있다 (다른 선생님은 403).
export const getReportedRetrospectiveComments = async (
  params: GetReportedRetrospectiveCommentsParams,
): Promise<ReportedRetrospectiveCommentPageResponse> => {
  const { data } =
    await apiClient.get<ReportedRetrospectiveCommentPageResponse>(
      "/api/admin/retrospective-comments/reported",
      { params },
    );
  return data;
};

export const hideRetrospectiveComment = async (
  commentId: number,
): Promise<void> => {
  await apiClient.patch<void>(
    `/api/admin/retrospective-comments/${commentId}/hide`,
  );
};

export const unhideRetrospectiveComment = async (
  commentId: number,
): Promise<void> => {
  await apiClient.patch<void>(
    `/api/admin/retrospective-comments/${commentId}/unhide`,
  );
};

export const deleteRetrospectiveComment = async (
  commentId: number,
): Promise<void> => {
  await apiClient.delete<void>(
    `/api/admin/retrospective-comments/${commentId}`,
  );
};

import { apiClient } from "@repo/lib";

import {
  LIKE_USER_PAGE_SIZE,
  MY_ENGAGEMENT_PAGE_SIZE,
  type LikeUserPageResponse,
} from "@/entities/engagement";

import { RETROSPECTIVE_COMMENT_PAGE_SIZE } from "../model/constants";
import type {
  MyLikedRetrospectiveCommentPageResponse,
  MyRetrospectiveCommentPageResponse,
  ReportRequest,
  RetrospectiveComment,
  RetrospectiveCommentPageResponse,
  RetrospectiveLikeResponse,
} from "../model/type";

// 회고록 반응 API — 재학생·선생님만 호출할 수 있다 (외부 사용자는 403).
// 전체 공개 기록과 내 기록에만 쓸 수 있고, 임시 저장 기록은 404다.

// 좋아요 토글 — 누르지 않았으면 추가, 이미 눌렀으면 취소한다.
export async function toggleRetrospectiveLike(
  retrospectiveId: number,
): Promise<RetrospectiveLikeResponse> {
  const { data } = await apiClient.post<RetrospectiveLikeResponse>(
    `/api/retrospective/${retrospectiveId}/like`,
  );
  return data;
}

// 댓글 목록 — 최신순 커서 방식. 첫 요청은 lastId 없이, 이후엔 직전 응답의 nextCursor 를 보낸다.
export async function getRetrospectiveComments(
  retrospectiveId: number,
  lastId?: number,
  size = RETROSPECTIVE_COMMENT_PAGE_SIZE,
): Promise<RetrospectiveCommentPageResponse> {
  const { data } = await apiClient.get<RetrospectiveCommentPageResponse>(
    `/api/retrospective/${retrospectiveId}/comments`,
    { params: { lastId, size } },
  );
  return data;
}

// 같은 사용자는 1분에 5개까지 작성할 수 있다 (초과 시 429).
export async function createRetrospectiveComment(
  retrospectiveId: number,
  content: string,
): Promise<RetrospectiveComment> {
  const { data } = await apiClient.post<RetrospectiveComment>(
    `/api/retrospective/${retrospectiveId}/comments`,
    { content: content.trim() },
  );
  return data;
}

export async function deleteRetrospectiveComment(
  retrospectiveId: number,
  commentId: number,
): Promise<void> {
  await apiClient.delete(
    `/api/retrospective/${retrospectiveId}/comments/${commentId}`,
  );
}

export async function toggleRetrospectiveCommentLike(
  retrospectiveId: number,
  commentId: number,
): Promise<RetrospectiveLikeResponse> {
  const { data } = await apiClient.post<RetrospectiveLikeResponse>(
    `/api/retrospective/${retrospectiveId}/comments/${commentId}/like`,
  );
  return data;
}

// 같은 댓글은 한 번만 신고할 수 있다 (409). 본인 댓글은 400.
export async function reportRetrospectiveComment(
  retrospectiveId: number,
  commentId: number,
  body: ReportRequest,
): Promise<void> {
  const detail = body.detail?.trim();
  await apiClient.post(
    `/api/retrospective/${retrospectiveId}/comments/${commentId}/report`,
    { reason: body.reason, detail: detail || undefined },
  );
}

// 좋아요한 사람 — 기록 작성자만 볼 수 있다 (아니면 403). 최근에 누른 순, page 는 1부터.
export async function getRetrospectiveLikeUsers(
  retrospectiveId: number,
  page = 1,
  size = LIKE_USER_PAGE_SIZE,
): Promise<LikeUserPageResponse> {
  const { data } = await apiClient.get<LikeUserPageResponse>(
    `/api/retrospective/${retrospectiveId}/likes`,
    { params: { page, size } },
  );
  return data;
}

// 댓글 좋아요한 사람 — 댓글 작성자만 볼 수 있다. 숨김·삭제된 댓글은 404.
export async function getRetrospectiveCommentLikeUsers(
  retrospectiveId: number,
  commentId: number,
  page = 1,
  size = LIKE_USER_PAGE_SIZE,
): Promise<LikeUserPageResponse> {
  const { data } = await apiClient.get<LikeUserPageResponse>(
    `/api/retrospective/${retrospectiveId}/comments/${commentId}/likes`,
    { params: { page, size } },
  );
  return data;
}

// 마이페이지 — 내가 회고록에 쓴 댓글 (최신순, 숨김 포함·삭제 제외). page 는 1부터, size 최대 50.
export async function getMyRetrospectiveComments(
  page = 1,
  size = MY_ENGAGEMENT_PAGE_SIZE,
): Promise<MyRetrospectiveCommentPageResponse> {
  const { data } = await apiClient.get<MyRetrospectiveCommentPageResponse>(
    "/api/users/me/retrospective-comments",
    { params: { page, size } },
  );
  return data;
}

// 마이페이지 — 좋아요한 회고록 댓글 (좋아요 누른 최신순, 숨김·삭제 제외). page 는 1부터, size 최대 50.
export async function getMyLikedRetrospectiveComments(
  page = 1,
  size = MY_ENGAGEMENT_PAGE_SIZE,
): Promise<MyLikedRetrospectiveCommentPageResponse> {
  const { data } = await apiClient.get<MyLikedRetrospectiveCommentPageResponse>(
    "/api/users/me/retrospective-comment-likes",
    { params: { page, size } },
  );
  return data;
}

// 전체 공개 글만 신고할 수 있다 (비공개·숨긴 글은 404). 같은 글은 한 번만(409), 본인 글은 400.
export async function reportRetrospective(
  retrospectiveId: number,
  body: ReportRequest,
): Promise<void> {
  const detail = body.detail?.trim();
  await apiClient.post(`/api/retrospective/${retrospectiveId}/report`, {
    reason: body.reason,
    detail: detail || undefined,
  });
}

import { apiClient } from "@repo/lib";

import { getOrCreateVisitorId } from "@/shared/utils";

import {
  COMMENT_PAGE_SIZE,
  type CommentPageResponse,
  type CreateCommentRequest,
  MY_ENGAGEMENT_PAGE_SIZE,
  LIKE_USER_PAGE_SIZE,
  type LikeResponse,
  type LikeUserPageResponse,
  type MyCommentPageResponse,
  type MyLikedProjectPageResponse,
  type ProjectComment,
  type ViewResponse,
} from "../model/types";

// 로그인 사용자는 서버가 헤더를 무시하므로 항상 보낸다.
export const increaseProjectView = async (
  projectId: number,
): Promise<ViewResponse> => {
  const { data } = await apiClient.post<ViewResponse>(
    `/api/project/${projectId}/view`,
    null,
    { headers: { "X-Visitor-Id": getOrCreateVisitorId() } },
  );
  return data;
};

export const likeProject = async (
  projectId: number,
): Promise<LikeResponse> => {
  const { data } = await apiClient.post<LikeResponse>(
    `/api/project/${projectId}/like`,
  );
  return data;
};

export const unlikeProject = async (projectId: number): Promise<LikeResponse> => {
  const { data } = await apiClient.delete<LikeResponse>(
    `/api/project/${projectId}/like`,
  );
  return data;
};

// page 는 1부터 시작, size 최대 50. 최신순.
export const getProjectComments = async (
  projectId: number,
  page = 1,
  size = COMMENT_PAGE_SIZE,
): Promise<CommentPageResponse> => {
  const { data } = await apiClient.get<CommentPageResponse>(
    `/api/project/${projectId}/comments`,
    { params: { page, size } },
  );
  return data;
};

export const createProjectComment = async (
  projectId: number,
  body: CreateCommentRequest,
): Promise<ProjectComment> => {
  const { data } = await apiClient.post<ProjectComment>(
    `/api/project/${projectId}/comments`,
    { content: body.content.trim() },
  );
  return data;
};

export const deleteProjectComment = async (
  projectId: number,
  commentId: number,
): Promise<void> => {
  await apiClient.delete(`/api/project/${projectId}/comments/${commentId}`);
};

// 마이페이지 — 내가 쓴 댓글 (최신순, 숨김 포함·삭제 제외). page 는 1부터, size 최대 50.
export const getMyComments = async (
  page = 1,
  size = MY_ENGAGEMENT_PAGE_SIZE,
): Promise<MyCommentPageResponse> => {
  const { data } = await apiClient.get<MyCommentPageResponse>(
    "/api/users/me/comments",
    { params: { page, size } },
  );
  return data;
};

// 마이페이지 — 좋아요한 프로젝트 (좋아요 누른 최신순). page 는 1부터, size 최대 50.
export const getMyLikedProjects = async (
  page = 1,
  size = MY_ENGAGEMENT_PAGE_SIZE,
): Promise<MyLikedProjectPageResponse> => {
  const { data } = await apiClient.get<MyLikedProjectPageResponse>(
    "/api/users/me/likes",
    { params: { page, size } },
  );
  return data;
};

// 좋아요한 사람 — 그 프로젝트 팀원만 볼 수 있다 (아니면 403). 최근에 누른 순, page 는 1부터.
export const getProjectLikeUsers = async (
  projectId: number,
  page = 1,
  size = LIKE_USER_PAGE_SIZE,
): Promise<LikeUserPageResponse> => {
  const { data } = await apiClient.get<LikeUserPageResponse>(
    `/api/project/${projectId}/likes`,
    { params: { page, size } },
  );
  return data;
};

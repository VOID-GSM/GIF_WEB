import type { GetReportedRetrospectiveCommentsParams } from "./type";

export const retrospectiveCommentQueryKeys = {
  all: ["admin-retrospective-comments"] as const,
  reported: (params: GetReportedRetrospectiveCommentsParams) =>
    [
      "admin-retrospective-comments",
      "reported",
      params.page,
      params.size,
    ] as const,
};

// 숨김·숨김 해제·삭제 mutation 공통 prefix — 처리 중인 댓글을 찾을 때 쓴다.
export const retrospectiveCommentMutationKeys = {
  all: ["admin-retrospective-comments", "moderate"] as const,
  hide: ["admin-retrospective-comments", "moderate", "hide"] as const,
  unhide: ["admin-retrospective-comments", "moderate", "unhide"] as const,
  delete: ["admin-retrospective-comments", "moderate", "delete"] as const,
};

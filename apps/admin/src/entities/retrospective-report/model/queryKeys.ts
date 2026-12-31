import type { GetReportedRetrospectivesParams } from "./type";

export const retrospectiveReportQueryKeys = {
  all: ["admin-retrospective-reports"] as const,
  reported: (params: GetReportedRetrospectivesParams) =>
    [
      "admin-retrospective-reports",
      "reported",
      params.page,
      params.size,
    ] as const,
};

// 숨김·숨김 해제·삭제 mutation 공통 prefix — 처리 중인 글을 찾을 때 쓴다.
export const retrospectiveReportMutationKeys = {
  all: ["admin-retrospective-reports", "moderate"] as const,
  hide: ["admin-retrospective-reports", "moderate", "hide"] as const,
  unhide: ["admin-retrospective-reports", "moderate", "unhide"] as const,
  delete: ["admin-retrospective-reports", "moderate", "delete"] as const,
};

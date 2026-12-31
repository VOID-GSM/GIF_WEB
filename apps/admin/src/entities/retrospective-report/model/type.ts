import type { RetrospectiveCommentReport } from "@/entities/retrospective-comment";

// GET /api/admin/retrospectives/reported — 신고된 회고록 글 (최근 신고순, 숨김 포함)
export interface ReportedRetrospective {
  id: number;
  title: string;
  summary: string;
  authorId: number;
  /** 사용자를 찾을 수 없으면 null */
  authorName: string | null;
  /** 시간대 없는 서버 시각 (LocalDateTime). 배열로 내려오는 경우가 있다 */
  createdAt: string | number[];
  hidden: boolean;
  reportCount: number;
  /** 최신순 — 댓글 신고 내역과 같은 모양 */
  reports: RetrospectiveCommentReport[];
}

export interface ReportedRetrospectivePageResponse {
  content: ReportedRetrospective[];
  totalElements: number;
  hasNext: boolean;
}

export interface GetReportedRetrospectivesParams {
  page: number; // 1부터
  size: number; // 1~50
}

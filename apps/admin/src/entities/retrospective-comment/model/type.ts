// 회고록 댓글 신고 사유 — SPAM(광고·도배) / ABUSE(욕설·비방) / SEXUAL(음란물) / PRIVACY(개인정보 노출) / OTHER(기타)
export type CommentReportReason =
  "SPAM" | "ABUSE" | "SEXUAL" | "PRIVACY" | "OTHER";

export interface RetrospectiveCommentReport {
  reporterId: number;
  /** 신고자 이름 — 서버 배포 전(GIF_SERVER#522)이거나 사용자를 찾을 수 없으면 없음 */
  reporterName?: string | null;
  reason: CommentReportReason;
  /** 자세한 내용. 쓰지 않았으면 null */
  detail: string | null;
  createdAt: string; // UTC ISO-8601
}

// GET /api/admin/retrospective-comments/reported — 신고된 회고록 댓글 (최근 신고순, 숨김 포함, 삭제 제외)
export interface ReportedRetrospectiveComment {
  id: number;
  retrospectiveId: number;
  userId: number;
  /** 작성 당시 이름 */
  authorName: string;
  content: string;
  createdAt: string; // UTC ISO-8601
  hidden: boolean;
  reportCount: number;
  /** 최신순 */
  reports: RetrospectiveCommentReport[];
}

export interface ReportedRetrospectiveCommentPageResponse {
  content: ReportedRetrospectiveComment[];
  totalElements: number;
  hasNext: boolean;
}

export interface GetReportedRetrospectiveCommentsParams {
  page: number; // 1부터
  size: number; // 1~50
}

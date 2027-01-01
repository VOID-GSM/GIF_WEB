// 회고록 도메인 타입

import type { AccountType } from "@/entities/auth";

export type RetrospectiveCategory =
  | "FEATURE"
  | "IMPROVEMENT"
  | "REFACTORING"
  | "TROUBLESHOOTING"
  | "RETROSPECT"
  | "PORTFOLIO";

/** 목록 필터에서만 쓰는 "전체"를 포함한 카테고리 값 */
export type RetrospectiveCategoryFilter = RetrospectiveCategory | "ALL";

export type RetrospectiveVisibility = "PUBLIC" | "PRIVATE";

export type RetrospectiveSort = "LATEST" | "OLDEST" | "LIKE";

export type RelatedWorkType = "ISSUE" | "PR";

export interface RelatedWork {
  id: number;
  type: RelatedWorkType;
  /** 이슈·PR 번호 (#12 의 12) */
  number: number;
  title: string;
  /** GitHub 이슈·PR 링크 (링크로 추가한 경우) */
  url?: string;
}

/** GET /api/retrospective — 회고록 목록 */
export interface ListRetrospectiveResponse {
  id: number;
  projectId?: number;
  title: string;
  summary: string;
  category: RetrospectiveCategory;
  visibility: RetrospectiveVisibility;
  grade: number;
  classNumber: number;
  teamNumber: number;
  teamName?: string;
  part: string;
  tags?: string[];
  authorName: string;
  /** 작성자 사용자 id (프로필 이동용) — 서버 배포 전 응답에는 없을 수 있다 */
  authorId?: number;
  bookmarkCount: number;
  isBookmarked: boolean;
  isMine?: boolean;
  createdAt: string;
  /** 작성자가 고른 썸네일 이미지 (POST /api/retrospective/image 로 올린 URL). 없으면 null */
  thumbnailUrl?: string | null;
  /** 좋아요 수 — 반응 API 배포 전 서버는 내려주지 않으므로 optional */
  likeCount?: number;
  /** 내가 좋아요를 눌렀는지 */
  liked?: boolean;
  /** 댓글 수 (숨김·삭제 제외) */
  commentCount?: number;
  /** 관리자가 신고를 확인해 숨긴 글인지 — 숨긴 글은 작성자 본인에게만 내려온다 */
  hidden?: boolean;
}

/** GET /api/retrospective/{id} — 회고록 상세 */
export interface DetailRetrospectiveResponse extends ListRetrospectiveResponse {
  content: string;
  relatedWorks: RelatedWork[];
  isDraft: boolean;
}

/** 목록 조회 쿼리 파라미터 */
export interface RetrospectiveQueryParams {
  category?: RetrospectiveCategoryFilter;
  keyword?: string;
  sort?: RetrospectiveSort;
  /** true면 내가 북마크한 회고록만 조회한다 */
  bookmarkedOnly?: boolean;
  /** true면 서버에서 내가 작성한 회고록만 조회한다 (GET /api/retrospective?mine=true) */
  mine?: boolean;
}

/** POST·PATCH /api/retrospective — 회고록 작성·수정 */
export interface UpsertRetrospectiveRequest {
  /** 지정 시 수정, 미지정 시 신규 작성 */
  id?: number;
  title: string;
  content: string;
  authorName?: string;
  category: RetrospectiveCategory;
  visibility: RetrospectiveVisibility;
  tags: string[];
  relatedWorks: RelatedWork[];
  /** 임시 저장 글을 작성 완료할 때, 새 글 작성 후 삭제할 임시 저장 글 id */
  draftId?: number;
  /** 썸네일 이미지 URL — 없으면 null. 수정 요청에서는 null 이면 빈 문자열로 보내 썸네일을 지운다 */
  thumbnailUrl?: string | null;
}

/** POST /api/retrospective/image — 본문·썸네일 이미지 업로드 */
export interface RetrospectiveImageUploadResponse {
  url: string;
}

export interface RetrospectivePageResponse {
  content: ListRetrospectiveResponse[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

/** POST /api/ai/retrospective/{action} — 회고록 AI 도움받기 */
export type RetrospectiveAiAction = "polish" | "structure" | "portfolio";

export interface RetrospectiveAiRequest {
  title?: string;
  category: RetrospectiveCategory;
  content: string;
  /** true면 서버에 보관된 오늘 결과를 무시하고 새로 생성한다 (사용 횟수 차감) */
  regenerate?: boolean;
}

export interface RetrospectiveAiResult {
  content: string;
  /** 구조 추천(structure)에서만 내려오는 추천 목차 */
  sections?: string[];
  /** true면 오늘 같은 입력으로 만든 결과를 다시 받은 것이다 (사용 횟수 차감 없음) */
  cached: boolean;
}

/** 회고록 댓글 작성자 (프로젝트 댓글 작성자와 같은 모양) */
export interface RetrospectiveCommentAuthor {
  id: number;
  name: string | null;
  profileImage: string | null;
  /** TEACHER 는 프로필이 없어 링크를 걸지 않는다. 사용자를 찾을 수 없으면 null */
  accountType: AccountType | null;
}

/** GET /api/retrospective/{id}/comments 항목 */
export interface RetrospectiveComment {
  id: number;
  author: RetrospectiveCommentAuthor;
  content: string;
  /** ISO-8601 instant (UTC) */
  createdAt: string;
  isMine: boolean;
  likeCount: number;
  liked: boolean;
}

/** 커서 기반 댓글 목록 — 다음 요청의 lastId 로 nextCursor 를 보낸다 */
export interface RetrospectiveCommentPageResponse {
  content: RetrospectiveComment[];
  totalElements: number;
  hasNext: boolean;
  /** 더 없으면 null */
  nextCursor: number | null;
}

/** GET /api/users/me/retrospective-comments 항목 */
export interface MyRetrospectiveComment {
  id: number;
  content: string;
  /** ISO-8601 instant (UTC) */
  createdAt: string;
  /** 관리자가 숨긴 댓글 — 회고록 댓글 목록에는 보이지 않는다 */
  hidden: boolean;
  likeCount: number;
  retrospectiveId: number;
  retrospectiveTitle: string;
}

export interface MyRetrospectiveCommentPageResponse {
  content: MyRetrospectiveComment[];
  totalElements: number;
  hasNext: boolean;
}

/** GET /api/users/me/retrospective-comment-likes 항목 */
export interface MyLikedRetrospectiveComment {
  commentId: number;
  content: string;
  /** ISO-8601 instant (UTC) */
  createdAt: string;
  author: RetrospectiveCommentAuthor;
  likeCount: number;
  /** ISO-8601 instant (UTC) */
  likedAt: string;
  retrospectiveId: number;
  retrospectiveTitle: string;
}

export interface MyLikedRetrospectiveCommentPageResponse {
  content: MyLikedRetrospectiveComment[];
  totalElements: number;
  hasNext: boolean;
}

/** GET /api/users/me/retrospective-likes 항목 — 회고록 목록 항목에 좋아요 누른 시각이 더해진다 */
export interface MyLikedRetrospective extends ListRetrospectiveResponse {
  /** ISO-8601 instant (UTC) */
  likedAt: string;
}

export interface MyLikedRetrospectivePageResponse {
  content: MyLikedRetrospective[];
  totalElements: number;
  hasNext: boolean;
}

/** 좋아요 토글 응답 — 프로젝트 좋아요와 같은 LikeResponse. 필드가 빠질 수 있어 optional */
export interface RetrospectiveLikeResponse {
  liked?: boolean;
  likes?: number;
}

export type CommentReportReason =
  "SPAM" | "ABUSE" | "SEXUAL" | "PRIVACY" | "OTHER";

/** POST /api/retrospective/{id}/report, /api/retrospective/{id}/comments/{commentId}/report */
export interface ReportRequest {
  reason: CommentReportReason;
  /** 자세한 내용 (선택, 최대 200자) */
  detail?: string;
}

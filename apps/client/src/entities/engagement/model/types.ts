import type { AccountType } from "@/entities/auth";
import type { EngagementFields } from "@/entities/project";

export const COMMENT_MAX_LENGTH = 500;
export const COMMENT_PAGE_SIZE = 20;

// 서버가 필드를 빠뜨릴 수 있어 optional — 캐시에 쓸 때 이전 값으로 폴백한다.
export interface ViewResponse {
  views?: number;
}

export interface LikeResponse {
  liked?: boolean;
  likes?: number;
}

export interface CommentAuthor {
  id: number;
  // 이름이 비어 있는 사용자가 있을 수 있다 (PublicProjectMember.name 과 동일).
  name: string | null;
  profileImage: string | null;
  /** TEACHER 는 프로필 조회가 404 라 링크를 비활성화한다. 사용자를 찾을 수 없으면 null */
  accountType: AccountType | null;
}

export interface ProjectComment {
  id: number;
  author: CommentAuthor;
  content: string;
  /** ISO-8601 instant */
  createdAt: string;
  isMine: boolean;
}

export interface CommentPageResponse {
  content: ProjectComment[];
  totalElements: number;
  hasNext: boolean;
}

export interface CreateCommentRequest {
  content: string;
}

// 프로젝트 상세 캐시(["project","detail",id]) 중 참여 지표 필드
export type ProjectEngagementFields = EngagementFields;

export const MY_ENGAGEMENT_PAGE_SIZE = 20;

/** GET /api/users/me/comments 항목 */
export interface MyComment {
  id: number;
  content: string;
  /** ISO-8601 instant (UTC) */
  createdAt: string;
  /** 관리자가 숨긴 댓글 — 프로젝트 댓글 목록에는 보이지 않는다 */
  hidden: boolean;
  projectId: number;
  projectName: string;
  teamName: string;
}

export interface MyCommentPageResponse {
  content: MyComment[];
  totalElements: number;
  hasNext: boolean;
}

/** GET /api/users/me/likes 항목 */
export interface MyLikedProject {
  projectId: number;
  projectName: string;
  teamName: string;
  logo: string | null;
  likeCount: number;
  /** ISO-8601 instant (UTC) */
  likedAt: string;
}

export interface MyLikedProjectPageResponse {
  content: MyLikedProject[];
  totalElements: number;
  hasNext: boolean;
}

export const LIKE_USER_PAGE_SIZE = 20;

/** 좋아요한 사람 목록 항목 — 프로젝트·회고록·회고록 댓글 공통 (GIF_SERVER#521) */
export interface LikeUser {
  userId: number;
  /** 사용자를 찾을 수 없으면 null */
  name: string | null;
  /** 업로드 이미지, 없으면 GitHub 아바타. 둘 다 없거나 사용자를 찾을 수 없으면 null */
  profileImage: string | null;
  /** TEACHER 는 프로필 조회가 404 라 링크를 걸지 않는다. 사용자를 찾을 수 없으면 null */
  accountType: AccountType | null;
  /** ISO-8601 instant (UTC) */
  likedAt: string;
}

/** 최근에 누른 순. page 는 1부터, size 는 1~50 */
export interface LikeUserPageResponse {
  content: LikeUser[];
  totalElements: number;
  hasNext: boolean;
}

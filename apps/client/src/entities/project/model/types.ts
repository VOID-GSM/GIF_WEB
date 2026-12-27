import type { AccountType } from "@/entities/auth";
import type { EngagementFields, RawEngagement } from "./engagement";

export interface CreateProjectRequest {
  name: string;
  teamName: string;
  description: string;
  grade: Grade;
  memberIds: number[];
  logo?: File;
}

export interface UserSearchResult {
  userId: number;
  name: string;
  studentNumber: string;
  // 이미 다른 팀에 소속된 학생인지 여부
  hasTeam: boolean;
}

export interface ProjectResponse {
  projectId: number;
  projectName: string;
  teamName: string;
  members: string[];
  description: string;
  thumbnailUrl?: string;
}

export interface Project {
  id: number;
  name: string;
  teamName: string;
  logo: string;
  grade: number;
}

// GET /api/project/me — 참여(생성)한 프로젝트 목록. 없으면 빈 배열 []
export type GetMyProjectResponse = Project[];

// 아이디어 페스티벌 참가 학년 (디자인 기준 1·2학년)
export const GRADES = [1, 2] as const;
export type Grade = (typeof GRADES)[number];

// 학년 필터 값 — "all"(전체 보기)은 필터 전용이라 프로젝트 생성용 Grade 타입과 분리한다.
export type GradeFilterValue = Grade | "all";

// isLiked: 비로그인 요청은 항상 false
export interface FilteredProject
  extends Pick<EngagementFields, "likeCount" | "isLiked" | "commentCount"> {
  id: number;
  name: string;
  teamName: string;
  logo: string;
  grade: Grade;
  // 조회수 — 서버가 빠뜨릴 수 있어 선택값으로 둔다 (조회순 정렬에만 쓴다)
  viewCount?: number;
}

// GET /api/project/filter?grade= — 학년별 프로젝트 목록 (참여 지표 누락 가능)
export type GetFilteredProjectsResponse = RawEngagement<FilteredProject>[];

export interface ProjectMember {
  userId: number;
  name: string;
  studentNumber: string;
  role: string;
  /** TEACHER 는 프로필 조회가 404 라 링크를 비활성화한다. 사용자를 찾을 수 없으면 null */
  accountType: AccountType | null;
}

// 비로그인·외부 사용자용 공개 응답의 팀원 — 학번이 빠진다.
export interface PublicProjectMember {
  /** 프로필 조회용 */
  userId: number;
  name: string | null;
  role: string;
  accountType: AccountType | null;
}

interface ProjectDetailBase extends EngagementFields {
  id: number;
  name: string;
  teamName: string;
  description: string;
  // ?lang=ja 로 조회했을 때 description 이 AI 일본어 번역문이면 true.
  // 번역이 아직 없거나 실패하면 한국어 원문과 함께 false 로 온다.
  descriptionTranslated?: boolean;
  logo: string;
  grade: number;
}

// GET /api/project/{projectId} — 교내 사용자(재학생·선생님)가 받는 프로젝트 상세
export interface ProjectDetail extends ProjectDetailBase {
  members: ProjectMember[];
}

// GET /api/project/{projectId} — 비로그인·외부 사용자가 받는 공개 응답
export interface PublicProjectDetail extends ProjectDetailBase {
  members: PublicProjectMember[];
}

// 같은 API가 요청자에 따라 둘 중 하나로 응답한다.
export type ProjectDetailResponse = ProjectDetail | PublicProjectDetail;

// GET /api/project/{projectId}/summary — AI가 생성한 프로젝트 요약 (응답은 요약 문자열)
export type ProjectSummaryResponse = string;

// GET /api/project/{projectId}/links — GitHub·배포 주소 등 팀이 등록한 링크
export interface ProjectLink {
  id: number;
  title: string;
  url: string;
}

export type GetProjectLinksResponse = ProjectLink[];

// POST /api/project/{projectId}/links, PATCH .../{linkId} 공용 요청 바디
export interface ProjectLinkRequest {
  title: string;
  url: string;
}

// PUT /api/project/{projectId}/update — 멤버는 추가/삭제 델타로 전달
// 팀명은 이미 서류로 제출해서 바꿀 수 없으므로 보내지 않는다 (서버는 생략한 필드를 유지).
// 팀원 추가·제외는 팀장만 가능 — 팀원이 수정할 때는 비워서 보낸다.
// 모든 필드는 선택값 — 실제로 바뀐 값만 보내야 다른 팀원이 그 사이 저장한 값을
// 옛 값으로 덮어쓰지 않고, 서버가 AI 요약을 불필요하게 지우지 않는다.
export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  grade?: number;
  addMemberIds?: number[];
  removeMemberIds?: number[];
  logo?: File;
}
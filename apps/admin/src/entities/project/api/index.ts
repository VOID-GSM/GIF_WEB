import { apiClient } from "@repo/lib";

import type {
  GetFilteredProjectsResponse,
  GetProjectLinksResponse,
  GetProjectNoteResponse,
  Grade,
  ProjectDetail,
  ProjectSummaryResponse,
  TransferLeaderRequest,
  UpdateProjectNoteRequest,
} from "../model/types";

// "all" 이면 grade 없이 호출한다 — 서버는 grade 를 생략하면 전체 학년을 반환한다.
export const getFilteredProjects = (grade: Grade | "all") =>
  apiClient.get<GetFilteredProjectsResponse>("/api/project/filter", {
    params: grade === "all" ? undefined : { grade },
  });

// 프로젝트명·팀명 부분 일치 검색 — 응답은 /filter 와 같은 형태 (grade 생략 = 전체 학년)
export const searchProjects = (keyword: string) =>
  apiClient.get<GetFilteredProjectsResponse>("/api/project/search", {
    params: { keyword },
  });

export const getProject = (projectId: number) =>
  apiClient.get<ProjectDetail>(`/api/project/${projectId}`);

export const getProjectSummary = (projectId: number) =>
  apiClient.get<ProjectSummaryResponse>(`/api/project/${projectId}/summary`);

export const getProjectLinks = (projectId: number) =>
  apiClient.get<GetProjectLinksResponse>(`/api/project/${projectId}/links`);

export const getProjectNote = (projectId: number) =>
  apiClient.get<GetProjectNoteResponse>(`/api/project/${projectId}/note`);

export const updateProjectNote = (
  projectId: number,
  body: UpdateProjectNoteRequest,
) => apiClient.put<void>(`/api/project/${projectId}/note`, body);

export const transferLeader = (
  projectId: number,
  newLeaderUserId: number,
) => {
  const body: TransferLeaderRequest = { newLeaderUserId };
  return apiClient.patch<void>(`/api/project/${projectId}/transfer-leader`, body);
};

// 팀원 공개 프로필 — 프로필 이미지 표시용으로 필요한 필드만 받는다.
export const getMemberProfile = async (userId: number) => {
  const { data } = await apiClient.get<{
    id: number;
    profileImageUrl: string | null;
  }>(`/api/users/${userId}/profile`);
  return data;
};

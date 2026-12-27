import { DEFAULT_LOCALE, type Locale } from "@repo/i18n";
import { apiClient } from "@repo/lib";

import type { RawEngagement } from "../model/engagement";
import type {
  CreateProjectRequest,
  ProjectDetail,
  ProjectDetailResponse,
  ProjectResponse,
  ProjectSummaryResponse,
  UpdateProjectRequest,
  UserSearchResult,
} from "../model/types";

export const createProject = async (
  data: CreateProjectRequest,
): Promise<number> => {
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("teamName", data.teamName);
  formData.append("description", data.description);
  formData.append("grade", String(data.grade));
  data.memberIds.forEach((id) => formData.append("memberIds", String(id)));
  if (data.logo) formData.append("logo", data.logo);

  const { data: responseData } = await apiClient.post<number>(
    "/api/project",
    formData,
    { headers: { "Content-Type": null } },
  );

  return responseData;
};

export const getMyProject = async (): Promise<ProjectResponse> => {
  const { data } = await apiClient.get<ProjectResponse>("/api/project/me");
  return data;
};

// 교내 사용자 전용 화면(수정·대시보드)에서 쓰는 상세 — 팀원 userId·학번이 포함된다.
// 참여 지표 필드가 빠질 수 있어 원본 응답 타입으로 받는다 — 훅에서 정규화한다.
export const getProject = async (
  projectId: number,
): Promise<RawEngagement<ProjectDetail>> => {
  const { data } = await apiClient.get<RawEngagement<ProjectDetail>>(
    `/api/project/${projectId}`,
  );
  return data;
};

// 서버가 번역 시 고유명사를 지키려고 붙인 <keep> 표시가 번역문에 남아 오는 경우가 있다.
// 맨 앞의 여러 줄짜리 <keep> 블록(<keep> 뒤에 줄바꿈)은 서버가 보낸 프로젝트명·팀명을
// 반복한 것이라 통째로 지운다. 맨 앞이라도 한 줄 인라인 <keep>(예: <keep>GIF</keep>は…)은
// 문장의 일부이므로 나머지 <keep> 과 마찬가지로 태그만 지우고 안의 글자는 남긴다.
// 번역할 본문을 감싸 보낸 <text>…</text> 도 AI가 그대로 돌려주는 경우가 있어 태그를 지운다.
const stripKeepMarkers = (text: string) =>
  text
    .replace(/^\s*<keep>[ \t]*\r?\n[\s\S]*?\r?\n[ \t]*<\/keep>\s*/, "")
    .replace(/<\/?keep>/g, "")
    .replace(/<\/?text>/g, "")
    .trim();

// 공개 상세 — 비로그인·외부 사용자는 팀원 userId·학번이 빠진 응답을 받는다.
// lang=ja 면 서버가 소개(description)를 AI 일본어 번역문으로 준다 (descriptionTranslated 로 구분).
// 수정 화면은 원문이 필요하므로 getProject 에는 lang 을 넘기지 않는다.
export const getPublicProject = async (
  projectId: number,
  lang: Locale,
): Promise<RawEngagement<ProjectDetailResponse>> => {
  const { data } = await apiClient.get<RawEngagement<ProjectDetailResponse>>(
    `/api/project/${projectId}`,
    { params: { lang } },
  );
  if (!data.descriptionTranslated) return data;
  return { ...data, description: stripKeepMarkers(data.description) };
};

export const updateProject = async (
  projectId: number,
  data: UpdateProjectRequest,
): Promise<void> => {
  const formData = new FormData();
  // 생략한 필드는 서버가 기존 값을 유지한다
  if (data.name !== undefined) formData.append("name", data.name);
  if (data.description !== undefined)
    formData.append("description", data.description);
  if (data.grade !== undefined) formData.append("grade", String(data.grade));
  data.addMemberIds?.forEach((id) =>
    formData.append("addMemberIds", String(id)),
  );
  data.removeMemberIds?.forEach((id) =>
    formData.append("removeMemberIds", String(id)),
  );
  if (data.logo) formData.append("logo", data.logo);

  await apiClient.put(`/api/project/${projectId}/update`, formData, {
    headers: { "Content-Type": null },
  });
};

// 설명만 바꿀 때 쓰는 API — 팀원이면 누구나 호출 가능
export const updateProjectDescription = async (
  projectId: number,
  description: string,
): Promise<void> => {
  await apiClient.patch(`/api/project/${projectId}/description`, {
    description,
  });
};

export const searchUsers = async (keyword: string): Promise<UserSearchResult[]> => {
  const { data } = await apiClient.get<UserSearchResult[]>("/api/project/users/search", {
    params: { keyword },
  });
  return data;
};

// lang=ja 면 서버가 AI 요약을 일본어로 번역해 준다 (번역 실패 시 한국어 요약으로 대체).
// 번역문에는 소개 번역처럼 <keep> 표시가 남을 수 있어 한국어가 아닐 때만 걷어낸다.
export const getProjectSummary = async (
  projectId: number,
  lang: Locale,
): Promise<ProjectSummaryResponse> => {
  const { data } = await apiClient.get<ProjectSummaryResponse>(
    `/api/project/${projectId}/summary`,
    { params: { lang } },
  );
  if (lang === DEFAULT_LOCALE || !data) return data;
  return stripKeepMarkers(data);
};

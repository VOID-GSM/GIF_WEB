import { apiClient } from "@repo/lib";

import { MY_ENGAGEMENT_PAGE_SIZE } from "@/entities/engagement";

import type {
  DetailRetrospectiveResponse,
  ListRetrospectiveResponse,
  MyLikedRetrospectivePageResponse,
  RelatedWork,
  RetrospectiveCategory,
  RetrospectiveImageUploadResponse,
  RetrospectivePageResponse,
  RetrospectiveQueryParams,
  RetrospectiveVisibility,
  UpsertRetrospectiveRequest,
} from "../model/type";

type ServerCategory =
  | "FEATURE_DEV"
  | "FEATURE_IMPROVEMENT"
  | "REFACTORING"
  | "TROUBLESHOOTING"
  | "RETROSPECTIVE"
  | "PORTFOLIO";

interface ServerRetrospectiveBase {
  id: number;
  title: string;
  summary: string;
  category: ServerCategory;
  visibility: RetrospectiveVisibility;
  grade: number;
  classNo: number;
  teamNo: number;
  part: string;
  bookmarkCount: number;
  isBookmarked: boolean;
  isMine?: boolean;
  authorName: string;
  /** 작성자 사용자 id — 백엔드 추가 예정. 오면 작성자 프로필(/users/{id})로 연결한다 */
  authorId?: number | null;
  createdAt: string | number[];
  tags?: string[] | null;
  projectId?: number;
  teamName?: string;
  thumbnailUrl?: string | null;
  likeCount?: number;
  liked?: boolean;
  commentCount?: number;
  hidden?: boolean;
}

type ServerListRetrospectiveResponse = ServerRetrospectiveBase;

interface ServerDetailRetrospectiveResponse extends ServerRetrospectiveBase {
  content?: string | null;
  relatedWorks?: ServerRelatedWork[] | null;
  isDraft: boolean;
  isMine: boolean;
}

interface ServerRelatedWork extends Omit<RelatedWork, "id" | "url"> {
  id?: number;
  url?: string;
  link?: string;
  githubUrl?: string;
}

interface ServerBookmarkToggleResponse {
  bookmarkCount: number;
  isBookmarked: boolean;
}

export const categoryToServer: Record<RetrospectiveCategory, ServerCategory> = {
  FEATURE: "FEATURE_DEV",
  IMPROVEMENT: "FEATURE_IMPROVEMENT",
  REFACTORING: "REFACTORING",
  TROUBLESHOOTING: "TROUBLESHOOTING",
  RETROSPECT: "RETROSPECTIVE",
  PORTFOLIO: "PORTFOLIO",
};

const categoryFromServer: Record<ServerCategory, RetrospectiveCategory> = {
  FEATURE_DEV: "FEATURE",
  FEATURE_IMPROVEMENT: "IMPROVEMENT",
  REFACTORING: "REFACTORING",
  TROUBLESHOOTING: "TROUBLESHOOTING",
  RETROSPECTIVE: "RETROSPECT",
  PORTFOLIO: "PORTFOLIO",
};

/**
 * 서버가 LocalDateTime을 배열([2026, 11, 2, 14, 16, 12, 486710000])로 내려주는 경우가 있어
 * 화면에서 쓰는 ISO 문자열("2026-11-02T14:16:12")로 맞춘다. 문자열이면 그대로 둔다.
 */
function toIsoString(value: string | number[]): string {
  if (!Array.isArray(value)) return value;
  const [year, month = 1, day = 1, hour = 0, minute = 0, second = 0] = value;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}`;
}

function mapListResponse(
  response: ServerListRetrospectiveResponse,
): ListRetrospectiveResponse {
  return {
    id: response.id,
    title: response.title,
    summary: response.summary,
    category: categoryFromServer[response.category],
    visibility: response.visibility,
    grade: response.grade,
    classNumber: response.classNo,
    teamNumber: response.teamNo,
    part: response.part,
    bookmarkCount: response.bookmarkCount,
    isBookmarked: response.isBookmarked,
    isMine: response.isMine ?? false,
    authorName: response.authorName,
    authorId: response.authorId ?? undefined,
    createdAt: toIsoString(response.createdAt),
    tags: response.tags ?? [],
    projectId: response.projectId,
    teamName: response.teamName,
    thumbnailUrl: response.thumbnailUrl ?? null,
    likeCount: response.likeCount,
    liked: response.liked,
    commentCount: response.commentCount,
    hidden: response.hidden ?? false,
  };
}

function mapDetailResponse(
  response: ServerDetailRetrospectiveResponse,
): DetailRetrospectiveResponse {
  return {
    ...mapListResponse(response),
    content: response.content ?? "",
    relatedWorks: (response.relatedWorks ?? []).map((work, index) => ({
      id: work.id ?? index,
      type: work.type,
      number: work.number,
      title: work.title,
      url: work.url ?? work.link ?? work.githubUrl,
    })),
    isDraft: response.isDraft,
  };
}

function toServerBody(payload: UpsertRetrospectiveRequest) {
  // 수정(id 있음)에서 생략(null)하면 서버가 기존 썸네일을 유지하므로, 지울 때는 빈 문자열을 보낸다.
  // 새로 만들 때는 썸네일이 없으면 아예 보내지 않는다.
  const thumbnailUrl =
    payload.id !== undefined
      ? (payload.thumbnailUrl ?? "")
      : payload.thumbnailUrl || undefined;

  return {
    thumbnailUrl,
    category: categoryToServer[payload.category],
    visibility: payload.visibility,
    title: payload.title,
    content: payload.content,
    tags: payload.tags,
    // 서버 RelatedWorkRequest는 type·number·title만 받는다 (url을 보내면 400)
    relatedWorks: payload.relatedWorks.map(({ type, number, title }) => ({
      type,
      number,
      title,
    })),
  };
}

export async function getRetrospectives(
  params: RetrospectiveQueryParams = {},
): Promise<RetrospectivePageResponse> {
  const { data } = await apiClient.get<{
    content: ServerListRetrospectiveResponse[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
    first: boolean;
    last: boolean;
    empty: boolean;
  }>("/api/retrospective", {
    params: {
      category:
        params.category && params.category !== "ALL"
          ? categoryToServer[params.category]
          : undefined,
      keyword: params.keyword?.trim() || undefined,
      sort: params.sort,
      bookmarkedOnly: params.bookmarkedOnly || undefined,
      mine: params.mine || undefined,
      page: 0,
      size: 100,
    },
  });

  return { ...data, content: data.content.map(mapListResponse) };
}

// GET /api/users/{userId}/retrospectives — 다른 사용자의 공개 기록 (본인이면 비공개 포함), 최신순.
// 재학생·선생님만 조회할 수 있다 (외부 사용자는 403).
export async function getUserRetrospectives(
  userId: number,
): Promise<RetrospectivePageResponse> {
  const { data } = await apiClient.get<
    Omit<RetrospectivePageResponse, "content"> & {
      content: ServerListRetrospectiveResponse[];
    }
  >(`/api/users/${userId}/retrospectives`, { params: { page: 0, size: 100 } });

  return { ...data, content: data.content.map(mapListResponse) };
}

// 마이페이지 — 좋아요한 회고록 (좋아요 누른 최신순). page 는 1부터, size 최대 50. 외부 사용자는 403.
export async function getMyLikedRetrospectives(
  page = 1,
  size = MY_ENGAGEMENT_PAGE_SIZE,
): Promise<MyLikedRetrospectivePageResponse> {
  const { data } = await apiClient.get<
    Omit<MyLikedRetrospectivePageResponse, "content"> & {
      content: (ServerListRetrospectiveResponse & { likedAt: string })[];
    }
  >("/api/users/me/retrospective-likes", { params: { page, size } });

  return {
    ...data,
    content: data.content.map((item) => ({
      ...mapListResponse(item),
      likedAt: item.likedAt,
    })),
  };
}

export async function getRetrospectiveDetail(
  id: number,
): Promise<DetailRetrospectiveResponse> {
  const { data } = await apiClient.get<ServerDetailRetrospectiveResponse>(
    `/api/retrospective/${id}`,
  );
  return mapDetailResponse(data);
}

export async function createRetrospective(
  payload: UpsertRetrospectiveRequest,
): Promise<number> {
  const { data } = await apiClient.post<number>(
    "/api/retrospective",
    toServerBody(payload),
  );
  return data;
}

export async function updateRetrospective(
  id: number,
  payload: UpsertRetrospectiveRequest,
): Promise<void> {
  await apiClient.patch(`/api/retrospective/${id}`, toServerBody(payload));
}

export async function getDraftRetrospectives(): Promise<
  DetailRetrospectiveResponse[]
> {
  // 임시 저장 글은 단건 조회 API가 없고(상세 API는 404), 목록이 본문까지 담은 상세 형태로 내려온다.
  // 그래서 목록 응답을 그대로 상세로 변환해 불러오기에 쓴다.
  const { data } = await apiClient.get<ServerDetailRetrospectiveResponse[]>(
    "/api/retrospective/draft",
  );
  return data.map((item) => ({ ...mapDetailResponse(item), isDraft: true }));
}

export async function createDraftRetrospective(
  payload: UpsertRetrospectiveRequest,
): Promise<number> {
  const { data } = await apiClient.post<number>(
    "/api/retrospective/draft",
    toServerBody(payload),
  );
  return data;
}

export async function updateDraftRetrospective(
  id: number,
  payload: UpsertRetrospectiveRequest,
): Promise<void> {
  await apiClient.patch(
    `/api/retrospective/draft/${id}`,
    toServerBody(payload),
  );
}

export async function deleteRetrospective(id: number): Promise<void> {
  await apiClient.delete(`/api/retrospective/${id}`);
}

export async function deleteDraftRetrospective(id: number): Promise<void> {
  await apiClient.delete(`/api/retrospective/draft/${id}`);
}

export async function toggleRetrospectiveBookmark(
  id: number,
): Promise<ServerBookmarkToggleResponse> {
  const { data } = await apiClient.post<ServerBookmarkToggleResponse>(
    `/api/retrospective/${id}/bookmark`,
  );
  return data;
}

// 기본 timeout(10초)으로는 느린 회선에서 10MB 이미지가 다 올라가기 전에 끊긴다
// (5Mbps 기준 약 16초). 최대 크기를 여유 있게 보낼 수 있도록 따로 늘린다.
const IMAGE_UPLOAD_TIMEOUT_MS = 60_000;

// POST /api/retrospective/image — 본문에 넣거나 썸네일로 쓸 이미지를 올린다.
// png·jpg·jpeg·gif·webp 만 받고(그 밖 400), 10MB 를 넘으면 413.
export async function uploadRetrospectiveImage(
  file: File,
): Promise<RetrospectiveImageUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post<RetrospectiveImageUploadResponse>(
    "/api/retrospective/image",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: IMAGE_UPLOAD_TIMEOUT_MS,
    },
  );
  return data;
}

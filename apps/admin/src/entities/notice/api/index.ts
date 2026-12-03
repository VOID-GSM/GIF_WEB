import { apiClient } from "@repo/lib";

import type {
  DetailNoticeResponse,
  ListNoticeResponse,
  NoticeTeacher,
  PostNoticeRequest,
} from "../model/type";

export const getNotices = async (): Promise<ListNoticeResponse[]> => {
  const { data } = await apiClient.get<ListNoticeResponse[]>("/api/notice");
  return data;
};

export const getNoticeDetail = async (
  noticeId: number,
): Promise<DetailNoticeResponse> => {
  const { data } = await apiClient.get<DetailNoticeResponse>(
    `/api/notice/${noticeId}`,
  );
  return data;
};

// 태그할 수 있는 선생님 목록 (본인·운영 계정 제외, 이름순)
export const getNoticeTeachers = async (): Promise<NoticeTeacher[]> => {
  const { data } = await apiClient.get<NoticeTeacher[]>("/api/notice/teachers");
  return data;
};

// 생성된 공지의 id를 반환한다.
export const postNotice = async (body: PostNoticeRequest): Promise<number> => {
  const { data } = await apiClient.post<number>("/api/notice", body);
  return data;
};

export const deleteNotice = async (noticeId: number): Promise<void> => {
  await apiClient.delete<void>(`/api/notice/${noticeId}`);
};

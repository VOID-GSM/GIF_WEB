import { apiClient } from "../axios";

// 공지 첨부 이미지 (GIF_SERVER #505) — 서버 제한과 같은 값이다.
export const MAX_NOTICE_IMAGES = 10;
export const MAX_NOTICE_IMAGE_SIZE_MB = 10;
export const NOTICE_IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "gif", "webp"];

// 공용 타임아웃(10초)으로는 10MB 이미지가 느린 회선에서 끊길 수 있어 업로드만 늘린다.
const UPLOAD_TIMEOUT_MS = 60_000;

export type NoticeImageError = "type" | "empty" | "size";

// 서버는 MIME이 아니라 파일명 확장자(대소문자 무관)로 형식을 검사하므로 같은 기준을 쓴다.
export const getNoticeImageError = (
  file: Pick<File, "name" | "size">,
): NoticeImageError | null => {
  const dot = file.name.lastIndexOf(".");
  const extension = dot < 0 ? "" : file.name.slice(dot + 1).toLowerCase();
  if (!NOTICE_IMAGE_EXTENSIONS.includes(extension)) return "type";
  if (file.size === 0) return "empty";
  if (file.size > MAX_NOTICE_IMAGE_SIZE_MB * 1024 * 1024) return "size";
  return null;
};

// POST /api/notice/image — 한 장을 올리고, 공지 작성의 imageUrls에 넣을 URL을 받는다. (선생님·학생회)
export const uploadNoticeImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await apiClient.post<{ url: string }>(
    "/api/notice/image",
    formData,
    {
      // 기본 JSON 헤더를 비워 브라우저가 multipart boundary를 붙이게 한다.
      headers: { "Content-Type": null },
      timeout: UPLOAD_TIMEOUT_MS,
    },
  );
  return data.url;
};

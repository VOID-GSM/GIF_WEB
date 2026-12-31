import {
  RETROSPECTIVE_IMAGE_EXTENSIONS,
  RETROSPECTIVE_IMAGE_MAX_BYTES,
} from "../model/constants";

export type RetrospectiveImageFileError = "type" | "size";

// 올리기 전에 서버와 같은 기준으로 먼저 걸러 불필요한 요청을 줄인다.
export function validateRetrospectiveImageFile(
  file: File,
): RetrospectiveImageFileError | null {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowed: readonly string[] = RETROSPECTIVE_IMAGE_EXTENSIONS;
  if (!file.name.includes(".") || !allowed.includes(extension)) return "type";
  if (file.size > RETROSPECTIVE_IMAGE_MAX_BYTES) return "size";
  return null;
}

// 본문 마크다운의 이미지 중 이 서버에 올린 회고록 이미지만 뽑는다.
// 썸네일은 서버가 자기 파일 주소(API 서버의 /files/retrospective/…)만 허용하므로,
// 경로가 비슷해도 다른 도메인의 외부 이미지는 후보에서 뺀다.
const MARKDOWN_IMAGE = /!\[[^\]]*\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const UPLOADED_PATH = /^\/files\/retrospective\/[^/]+\.(png|jpe?g|gif|webp)$/i;

function isUploadedRetrospectiveImageUrl(url: string): boolean {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiBaseUrl) return false;
  try {
    const target = new URL(url);
    return (
      target.origin === new URL(apiBaseUrl).origin &&
      UPLOADED_PATH.test(target.pathname)
    );
  } catch {
    return false;
  }
}

export function extractUploadedImageUrls(content: string): string[] {
  const urls = new Set<string>();
  for (const match of content.matchAll(MARKDOWN_IMAGE)) {
    const url = match[1];
    if (isUploadedRetrospectiveImageUrl(url)) urls.add(url);
  }
  return [...urls];
}

// 마크다운 대체 텍스트로 쓸 파일 이름 — 확장자를 떼고 괄호·대괄호는 지운다.
export function toImageAltText(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "").replace(/[[\]()]/g, "").trim();
}

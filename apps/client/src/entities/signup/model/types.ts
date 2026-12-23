import type { ClientRole } from "./positions";

export interface PostClientInfoRequest {
  clientRole: ClientRole;
}

export interface PostClientInfoResponse {
  accessToken: string; // 역할이 반영된 새 accessToken
}

// 외부 사용자(Google 로그인) 첫 가입 정보 — POST /api/auth/external/profile
export interface PostExternalProfileRequest {
  name: string;
  phone: string; // 숫자만 (서버가 한 번 더 정규화한다)
  agreedTerms: true;
  over14: true;
}

export interface PostExternalProfileResponse {
  profileCompleted: boolean;
  name: string;
  maskedPhone: string; // 010-****-1234
  termsAgreedAt: string;
}

// 외부 사용자 프로필 API 가 돌려주는 오류 코드 (응답 본문의 code)
export const EXTERNAL_PROFILE_ERROR_CODES = {
  PROFILE_REQUIRED: "PROFILE_REQUIRED",
  PROFILE_ALREADY_COMPLETED: "PROFILE_ALREADY_COMPLETED",
  PHONE_ALREADY_REGISTERED: "PHONE_ALREADY_REGISTERED",
  PROFILE_COLLECTION_CLOSED: "PROFILE_COLLECTION_CLOSED",
  EXTERNAL_PROFILE_UNAVAILABLE: "EXTERNAL_PROFILE_UNAVAILABLE",
  INVALID_NAME: "INVALID_NAME",
  INVALID_PHONE: "INVALID_PHONE",
} as const;

export type ExternalProfileErrorCode =
  (typeof EXTERNAL_PROFILE_ERROR_CODES)[keyof typeof EXTERNAL_PROFILE_ERROR_CODES];

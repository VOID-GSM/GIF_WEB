// 약관 제목·본문은 번역 리소스(auth.terms.<id>)에 있다.
export interface TermsSection {
  id: string;
  required: boolean;
}

// 재학생(DataGSM 로그인) 첫 로그인 약관
export const STUDENT_TERMS: TermsSection[] = [
  {
    id: "service",
    required: true,
  },
  {
    id: "privacy",
    required: true,
  },
];

// 외부 사용자(Google 로그인) 전용 약관 — 학교 계정 기준 문구 대신 외부인 기준 문구를 쓴다.
export const EXTERNAL_TERMS: TermsSection[] = [
  {
    id: "externalService",
    required: true,
  },
  {
    id: "externalPrivacy",
    required: true,
  },
];

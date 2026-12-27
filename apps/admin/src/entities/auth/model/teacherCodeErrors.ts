import { getApiErrorCode } from "@repo/lib";

// 인증번호 로그인 실패 시 서버가 내려주는 code (GIF_SERVER AuthErrorCode)
const TEACHER_CODE_ERROR_MESSAGES: Record<string, string> = {
  TEACHER_CODE_INVALID: "인증번호가 올바르지 않습니다.",
  TEACHER_NAME_INVALID: "이름을 올바르게 입력해주세요.",
  TEACHER_CODE_LOGIN_DISABLED: "지금은 인증번호 로그인을 사용할 수 없습니다.",
  TEACHER_CODE_ADMIN_ACCOUNT:
    "관리자 계정과 이름이 같습니다. DataGSM으로 로그인해주세요.",
  TEACHER_CODE_ACCOUNT_NOT_ALLOWED:
    "인증번호로 로그인할 수 없는 계정입니다. DataGSM으로 로그인해주세요.",
  TEACHER_NAME_DUPLICATED:
    "같은 이름의 선생님이 여러 명입니다. DataGSM으로 로그인해주세요.",
  TEACHER_CODE_ACCOUNT_CONFLICT: "잠시 후 다시 시도해주세요.",
  TEACHER_CODE_TOO_MANY_ATTEMPTS:
    "인증번호를 너무 많이 틀렸습니다. 10분 뒤 다시 시도해주세요.",
};

const STATUS_FALLBACK_MESSAGES: Record<number, string> = {
  400: "인증번호와 이름을 확인해주세요.",
  403: "인증번호로 로그인할 수 없습니다. DataGSM으로 로그인해주세요.",
  409: "같은 이름의 계정 문제로 로그인할 수 없습니다. DataGSM으로 로그인해주세요.",
  429: "시도 횟수를 초과했습니다. 10분 뒤 다시 시도해주세요.",
};

export function getTeacherCodeErrorMessage(error: unknown): string {
  const code = getApiErrorCode(error);
  if (code && TEACHER_CODE_ERROR_MESSAGES[code]) {
    return TEACHER_CODE_ERROR_MESSAGES[code];
  }

  const response = (
    error as { response?: { status?: number; data?: { message?: unknown } } }
  )?.response;
  // 입력값 검증 실패(@Valid)는 서버 메시지("이름은 20자 이하로…" 등)를 그대로 보여준다.
  if (response?.status === 400 && typeof response.data?.message === "string") {
    return response.data.message;
  }
  if (response?.status && STATUS_FALLBACK_MESSAGES[response.status]) {
    return STATUS_FALLBACK_MESSAGES[response.status];
  }
  return "로그인 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
}

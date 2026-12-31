import { isAxiosError } from "axios";

// 반응 API 실패 시 상태 코드별 안내 문구를 고르기 위해 쓴다. 네트워크 오류면 undefined.
export const getErrorStatus = (error: unknown): number | undefined =>
  isAxiosError(error) ? error.response?.status : undefined;

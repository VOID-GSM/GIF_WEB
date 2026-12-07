import type { GetMyInfoResponse } from "@/entities/auth/model/types";
import { PRIVILEGED_ADMIN_EMAIL } from "@/shared/constants";

type MyInfo = Pick<GetMyInfoResponse, "adminRole" | "email"> | undefined;

// 탭 노출과 페이지 접근이 같은 조건을 쓰도록 권한 판단을 한 곳에 모아 둔다.

// 댓글 관리: VOID 권한 계정 또는 운영 계정
export const canManageComments = (myInfo: MyInfo) =>
  myInfo?.adminRole === "VOID" || myInfo?.email === PRIVILEGED_ADMIN_EMAIL;

// 문의 관리(답변): 운영 계정
export const canManageInquiry = (myInfo: MyInfo) =>
  myInfo?.email === PRIVILEGED_ADMIN_EMAIL;

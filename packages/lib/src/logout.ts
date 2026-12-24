import { releasePushSubscription } from "./push/releasePushSubscription";
import { endAuthSession } from "./token";

// 토큰이 있어야 서버 구독을 해제할 수 있어 세션 정리보다 먼저 한다.
// refresh token(HttpOnly 쿠키)은 프론트에서 지울 수 없어 서버에 폐기를 요청하고,
// 실패하더라도 로그아웃 표시를 남겨 다시 로그인할 때까지 재발급되지 않게 한다.
// 화면 이동은 호출 측(라우터)에서 한다.
// @returns refresh token 폐기 성공 여부
export const logout = async (): Promise<boolean> => {
  await releasePushSubscription();
  return endAuthSession();
};

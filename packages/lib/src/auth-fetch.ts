import { isSessionExpiry, redirectToSignIn } from "./session";
import { getAccessToken, isSessionExpiredError, reissueAccessToken } from "./token";

const withAuthorization = (init: RequestInit | undefined, token: string | null) => {
  const headers = new Headers(init?.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return { ...init, credentials: init?.credentials ?? "include", headers } satisfies RequestInit;
};

/**
 * apiClient(axios) 대신 fetch 를 써야 하는 요청(blob·평문 응답 등)용.
 * accessToken 을 실어 보내고, 401 이면 재발급한 토큰으로 한 번 다시 보낸다.
 * refresh token 도 만료됐으면 로그인 페이지로 보낸다. 응답은 fetch 와 같이 그대로 돌려준다.
 */
export const authFetch = async (
  input: string | URL,
  init?: RequestInit,
): Promise<Response> => {
  const sentToken = getAccessToken();
  const res = await fetch(input, withAuthorization(init, sentToken));
  if (!isSessionExpiry(res.status, Boolean(sentToken))) return res;

  let token: string;
  try {
    token = await reissueAccessToken(sentToken);
  } catch (error) {
    if (isSessionExpiredError(error)) redirectToSignIn();
    return res;
  }

  const retried = await fetch(input, withAuthorization(init, token));
  if (retried.status === 401) redirectToSignIn();
  return retried;
};

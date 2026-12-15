import { http } from "msw";
import { afterEach, describe, expect, it } from "vitest";

import { apiClient, setSessionExpected } from "./axios";
import { getCookieValue, setCookieValue } from "./cookie";
import { AUTH_COOKIE_KEYS } from "./cookie-keys";
import { PUSH_SYNC_FLAG_KEY } from "./push/lib";
import { apiJson, apiStatus } from "./test/http";
import { stubLocation } from "./test/location";
import { server } from "./test/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const ORIGINAL_HREF = "https://gif.test/current";

const login = () => {
  setCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN, "valid-token", { path: "/" });
  setCookieValue(AUTH_COOKIE_KEYS.CLIENT_ROLE, "STUDENT", { path: "/" });
};

// 서버가 status 로 응답하는 요청을 보내고, 결과(에러)를 돌려준다.
const requestWithStatus = async (status: number) => {
  server.use(
    http.get(`${API_URL}/test`, () => apiStatus(status)),
  );
  return apiClient.get("/test").then(
    () => {
      throw new Error("요청이 실패해야 하는데 성공했다");
    },
    (error: unknown) => error,
  );
};

afterEach(() => {
  // 모듈 전역 상태라 테스트끼리 새지 않도록 기본값으로 되돌린다.
  setSessionExpected(true);
});

describe("요청 인터셉터: 토큰 첨부", () => {
  it("access_token 쿠키가 있으면 Bearer 토큰을 붙인다", async () => {
    login();
    let authorization: string | null = null;
    server.use(
      http.get(`${API_URL}/me`, ({ request }) => {
        authorization = request.headers.get("Authorization");
        return apiJson({ ok: true });
      }),
    );

    await apiClient.get("/me");

    expect(authorization).toBe("Bearer valid-token");
  });

  // base64 패딩처럼 토큰 값에 '=' 가 들어가도 잘리지 않아야 한다.
  it("토큰 값에 '=' 가 포함돼도 전체를 그대로 보낸다", async () => {
    setCookieValue("other", "x", { path: "/" });
    setCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN, "abc.def==", { path: "/" });
    let authorization: string | null = null;
    server.use(
      http.get(`${API_URL}/me`, ({ request }) => {
        authorization = request.headers.get("Authorization");
        return apiJson({ ok: true });
      }),
    );

    await apiClient.get("/me");

    expect(authorization).toBe("Bearer abc.def==");
  });

  // 세션 쿠키가 다른 origin 의 API 서버로 전송되려면 credentials 가 include 여야 한다.
  it("API 서버로 쿠키를 함께 보낸다 (credentials: include)", async () => {
    let credentials: RequestCredentials | null = null;
    server.use(
      http.get(`${API_URL}/me`, ({ request }) => {
        credentials = request.credentials;
        return apiJson({ ok: true });
      }),
    );

    await apiClient.get("/me");

    expect(credentials).toBe("include");
  });

  it("토큰이 없으면 Authorization 헤더를 보내지 않는다", async () => {
    let authorization: string | null = "unset";
    server.use(
      http.get(`${API_URL}/public`, ({ request }) => {
        authorization = request.headers.get("Authorization");
        return apiJson({ ok: true });
      }),
    );

    await apiClient.get("/public");

    expect(authorization).toBeNull();
  });
});

describe("응답 인터셉터: 세션 만료 처리 결정 테이블", () => {
  // status × 토큰 유무 × 로그인 화면 여부 × 현재 경로 조합마다
  // "로그인 페이지로 보내는가" 가 기대대로 갈리는지 한 번에 검증한다.
  // 이 분기가 틀리면 사용자가 이유 없이 로그아웃되거나(과잉), 만료된 화면에 갇힌다(누락).
  it.each`
    scenario                                                   | status | hasToken | sessionExpected | path                   | redirectTo
    ${"토큰으로 보낸 요청이 401 → 세션 만료, 보던 페이지를 들고 로그인으로"} | ${401} | ${true}  | ${true}         | ${"/projects/12?tab=a"} | ${"/signin?redirect=%2Fprojects%2F12%3Ftab%3Da"}
    ${"로그인 화면인데 토큰 쿠키가 만료돼 사라진 401 → 세션 만료"}        | ${401} | ${false} | ${true}         | ${"/projects"}          | ${"/signin?redirect=%2Fprojects"}
    ${"비로그인 화면이어도 토큰을 보냈다면 401 → 세션 만료"}             | ${401} | ${true}  | ${false}        | ${"/notice"}            | ${"/signin?redirect=%2Fnotice"}
    ${"비로그인 화면에서 토큰 없이 받은 401 → 만료 아님, 이동 안 함"}      | ${401} | ${false} | ${false}        | ${"/notice"}            | ${null}
    ${"/signin 에서의 401 → 리다이렉트 루프 방지, 이동 안 함"}           | ${401} | ${true}  | ${true}         | ${"/signin"}            | ${null}
    ${"/callback 에서의 401 → 리다이렉트 루프 방지, 이동 안 함"}         | ${401} | ${true}  | ${true}         | ${"/callback/google"}   | ${null}
    ${"403 은 인증은 유효(권한 없음) → 로그아웃하지 않음"}               | ${403} | ${true}  | ${true}         | ${"/projects"}          | ${null}
    ${"500 서버 에러 → 로그아웃하지 않음"}                           | ${500} | ${true}  | ${true}         | ${"/projects"}          | ${null}
  `(
    "$scenario",
    async ({ status, hasToken, sessionExpected, path, redirectTo }) => {
      if (hasToken) login();
      setSessionExpected(sessionExpected);
      const location = stubLocation(path);
      location.href = ORIGINAL_HREF;

      const error = await requestWithStatus(status);

      // 어떤 경우에도 에러는 호출 측(onError)으로 전파돼야 한다.
      expect(error).toMatchObject({ response: { status } });
      expect(location.href).toBe(redirectTo ?? ORIGINAL_HREF);
    },
  );
});

describe("응답 인터셉터: 세션 만료 시 정리", () => {
  it("만료된 인증 쿠키와 푸시 동기화 플래그를 지운다", async () => {
    login();
    sessionStorage.setItem(PUSH_SYNC_FLAG_KEY, "1");
    stubLocation("/projects");

    await requestWithStatus(401);

    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBeNull();
    expect(getCookieValue(AUTH_COOKIE_KEYS.CLIENT_ROLE)).toBeNull();
    expect(sessionStorage.getItem(PUSH_SYNC_FLAG_KEY)).toBeNull();
  });

  it("403 에서는 인증 쿠키를 유지한다", async () => {
    login();
    stubLocation("/projects");

    await requestWithStatus(403);

    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBe("valid-token");
  });
});

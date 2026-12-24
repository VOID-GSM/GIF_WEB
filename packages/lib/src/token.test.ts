import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { authFetch } from "./auth-fetch";
import { apiClient, setGuestPathMatcher, setSessionExpected } from "./axios";
import { getCookieValue, setCookieValue } from "./cookie";
import { AUTH_COOKIE_KEYS, SIGNED_OUT_COOKIE_KEY } from "./cookie-keys";
import { logout } from "./logout";
import { apiJson, apiStatus } from "./test/http";
import { stubLocation } from "./test/location";
import { server } from "./test/server";
import {
  discardIssuedSession,
  reissueAccessToken,
  saveAccessToken,
  startAuthSession,
} from "./token";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const REISSUE_URL = `${API_URL}/api/auth/reissue`;
const ORIGINAL_HREF = "https://gif.test/current";

const OLD_TOKEN = "old-token";
const NEW_TOKEN = "new-token";

const login = (token = OLD_TOKEN) => {
  setCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN, token, { path: "/" });
  setCookieValue(AUTH_COOKIE_KEYS.CLIENT_ROLE, "STUDENT", { path: "/" });
};

// 새 토큰만 통과시키고 나머지는 401 로 응답하는 보호 API
const protectedApi = (path = "/me") =>
  http.get(`${API_URL}${path}`, ({ request }) =>
    request.headers.get("Authorization") === `Bearer ${NEW_TOKEN}`
      ? apiJson({ ok: true })
      : apiStatus(401),
  );

// 재발급 응답을 정하고, 호출 횟수를 센다.
const mockReissue = (respond: () => Response = () =>
  apiJson({ accessToken: NEW_TOKEN, accessTokenExpiresIn: 3600 }),
) => {
  const calls = { count: 0 };
  server.use(
    http.post(REISSUE_URL, () => {
      calls.count += 1;
      return respond();
    }),
  );
  return calls;
};

const stubPage = (path = "/projects") => {
  const location = stubLocation(path);
  location.href = ORIGINAL_HREF;
  return location;
};

afterEach(() => {
  setSessionExpected(true);
  setGuestPathMatcher(() => false);
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("apiClient: 401 → 재발급 → 재시도", () => {
  it("새 accessToken 으로 다시 보내 결과를 돌려주고 쿠키를 바꾼다", async () => {
    login();
    stubPage();
    server.use(protectedApi());
    const reissue = mockReissue();

    const response = await apiClient.get("/me");

    expect(response.data).toEqual({ ok: true });
    expect(reissue.count).toBe(1);
    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBe(NEW_TOKEN);
  });

  // refresh token 은 API 서버의 HttpOnly 쿠키라 credentials 가 include 여야 실린다.
  // 도중에 페이지를 떠나도 rotation 된 refresh token 의 Set-Cookie 를 받도록 keepalive 로 보낸다.
  // (msw 는 가로챈 요청을 복제하며 두 값을 잃으므로 fetch 에 넘어간 Request 를 직접 본다)
  it("재발급 요청은 쿠키를 함께 실어 keepalive 로 보낸다", async () => {
    login();
    stubPage();
    server.use(protectedApi());
    mockReissue();
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    await apiClient.get("/me");

    const reissueRequests = fetchSpy.mock.calls
      .map(([input]) => input)
      .filter((input): input is Request => input instanceof Request)
      .filter((request) => request.url === REISSUE_URL);
    expect(reissueRequests).toHaveLength(1);
    expect(reissueRequests[0]).toMatchObject({ credentials: "include", keepalive: true });
    fetchSpy.mockRestore();
  });

  // 같은 refresh token 을 두 번 보내면 서버가 탈취로 보고 모든 기기를 로그아웃시킨다.
  it("동시에 401 을 받은 요청들은 재발급을 한 번만 한다", async () => {
    login();
    stubPage();
    server.use(protectedApi("/a"), protectedApi("/b"), protectedApi("/c"));
    const reissue = mockReissue();

    const results = await Promise.all(
      ["/a", "/b", "/c"].map((path) => apiClient.get(path)),
    );

    expect(results.map((r) => r.status)).toEqual([200, 200, 200]);
    expect(reissue.count).toBe(1);
  });

  it("다른 탭이 이미 재발급해 쿠키 토큰이 바뀌었으면 재발급하지 않고 그 토큰을 쓴다", async () => {
    login();
    stubPage();
    const reissue = mockReissue();
    server.use(
      http.get(`${API_URL}/me`, ({ request }) => {
        if (request.headers.get("Authorization") === `Bearer ${NEW_TOKEN}`) {
          return apiJson({ ok: true });
        }
        // 이 요청이 실패하는 사이 다른 탭이 새 토큰을 저장했다.
        login(NEW_TOKEN);
        return apiStatus(401);
      }),
    );

    const response = await apiClient.get("/me");

    expect(response.status).toBe(200);
    expect(reissue.count).toBe(0);
  });

  it("재발급한 토큰으로도 401 이면 다시 재발급하지 않고 로그인으로 보낸다", async () => {
    login();
    const location = stubPage("/projects");
    server.use(http.get(`${API_URL}/me`, () => apiStatus(401)));
    const reissue = mockReissue();

    const error = await apiClient.get("/me").catch((e: unknown) => e);

    expect(error).toMatchObject({ response: { status: 401 } });
    expect(reissue.count).toBe(1);
    expect(location.href).toBe("/signin?redirect=%2Fprojects");
  });

  it("재시도한 요청의 다른 에러(403)는 그대로 호출 측에 전달한다", async () => {
    login();
    const location = stubPage();
    server.use(
      http.get(`${API_URL}/me`, ({ request }) =>
        apiStatus(
          request.headers.get("Authorization") === `Bearer ${NEW_TOKEN}` ? 403 : 401,
        ),
      ),
    );
    mockReissue();

    const error = await apiClient.get("/me").catch((e: unknown) => e);

    expect(error).toMatchObject({ response: { status: 403 } });
    expect(location.href).toBe(ORIGINAL_HREF);
  });
});

describe("apiClient: 재발급 실패", () => {
  it.each`
    scenario                                     | code
    ${"refresh token 만료"}                      | ${"REFRESH_TOKEN_EXPIRED"}
    ${"이미 사용된 토큰(모든 기기 로그아웃)"}         | ${"REFRESH_TOKEN_REUSED"}
    ${"refresh token 쿠키 없음"}                  | ${"REFRESH_TOKEN_MISSING"}
  `("$scenario(401) → 인증 쿠키를 지우고 로그인으로 보낸다", async ({ code }) => {
    login();
    const location = stubPage("/projects");
    server.use(protectedApi());
    mockReissue(() => apiJson({ code }, 401));

    const error = await apiClient.get("/me").catch((e: unknown) => e);

    expect(error).toMatchObject({ response: { status: 401 } });
    expect(location.href).toBe("/signin?redirect=%2Fprojects");
    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBeNull();
    expect(getCookieValue(AUTH_COOKIE_KEYS.CLIENT_ROLE)).toBeNull();
  });

  it.each`
    scenario                  | respond
    ${"요청이 몰림(503)"}       | ${() => apiStatus(503)}
    ${"네트워크 오류"}           | ${() => HttpResponse.error()}
  `("$scenario → 로그아웃시키지 않고 원래 401 을 전파한다", async ({ respond }) => {
    login();
    const location = stubPage();
    server.use(protectedApi());
    mockReissue(respond);

    const error = await apiClient.get("/me").catch((e: unknown) => e);

    expect(error).toMatchObject({ response: { status: 401 } });
    expect(location.href).toBe(ORIGINAL_HREF);
    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBe(OLD_TOKEN);
  });

  it("실패한 재발급은 다음 401 에서 다시 시도할 수 있다", async () => {
    login();
    stubPage();
    server.use(protectedApi());
    mockReissue(() => apiStatus(503));
    await apiClient.get("/me").catch(() => undefined);

    const reissue = mockReissue();
    const response = await apiClient.get("/me");

    expect(response.status).toBe(200);
    expect(reissue.count).toBe(1);
  });

  it.each`
    path
    ${"/api/auth/signin"}
    ${"/api/auth/dg/callback"}
    ${"/api/auth/google/callback"}
  `("로그인 API($path)의 401 은 재발급하지 않고 그대로 전파한다", async ({ path }) => {
    login();
    const location = stubPage("/callback");
    server.use(http.get(`${API_URL}${path}`, () => apiStatus(401)));
    const reissue = mockReissue();

    const error = await apiClient.get(path).catch((e: unknown) => e);

    expect(error).toMatchObject({ response: { status: 401 } });
    expect(reissue.count).toBe(0);
    expect(location.href).toBe(ORIGINAL_HREF);
    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBe(OLD_TOKEN);
  });

  it("비로그인 화면에서 토큰 없이 받은 401 은 재발급하지 않는다", async () => {
    setSessionExpected(false);
    stubPage("/notice");
    server.use(http.get(`${API_URL}/public`, () => apiStatus(401)));
    const reissue = mockReissue();

    await apiClient.get("/public").catch(() => undefined);

    expect(reissue.count).toBe(0);
  });
});

describe("재발급 실패: 비로그인으로 볼 수 있는 화면", () => {
  it("공개 페이지면 로그인으로 보내지 않고 인증 쿠키만 지운 뒤 게스트로 다시 그린다", async () => {
    setGuestPathMatcher((pathname) => pathname.startsWith("/projects"));
    login();
    const location = stubPage("/projects/12");
    server.use(protectedApi());
    mockReissue(() => apiJson({ code: "REFRESH_TOKEN_EXPIRED" }, 401));

    await apiClient.get("/me").catch(() => undefined);

    expect(location.reload).toHaveBeenCalled();
    expect(location.href).toBe(ORIGINAL_HREF);
    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBeNull();
  });

  it("로그인이 필요한 페이지는 그대로 로그인으로 보낸다", async () => {
    setGuestPathMatcher((pathname) => pathname.startsWith("/projects"));
    login();
    const location = stubPage("/forms");
    server.use(protectedApi());
    mockReissue(() => apiJson({ code: "REFRESH_TOKEN_EXPIRED" }, 401));

    await apiClient.get("/me").catch(() => undefined);

    expect(location.reload).not.toHaveBeenCalled();
    expect(location.href).toBe("/signin?redirect=%2Fforms");
  });
});

describe("인증 쿠키 수명", () => {
  // document.cookie 로는 만료 시각을 읽을 수 없어 쓰기를 가로채 max-age 를 본다.
  const captureMaxAge = (key: string) => {
    const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, "cookie")!;
    const maxAges: number[] = [];
    vi.spyOn(document, "cookie", "set").mockImplementation((value: string) => {
      const [pair] = value.split(";");
      const match = value.match(/max-age=(\d+)/);
      if (pair?.startsWith(`${key}=`) && pair !== `${key}=` && match) {
        maxAges.push(Number(match[1]));
      }
      descriptor.set!.call(document, value);
    });
    return maxAges;
  };

  it("재발급한 토큰은 로그인 시점 기준 남은 시간만큼만 둔다", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T00:00:00Z"));
    startAuthSession(OLD_TOKEN);

    vi.setSystemTime(new Date("2026-12-11T00:00:00Z"));
    const maxAges = captureMaxAge(AUTH_COOKIE_KEYS.ACCESS_TOKEN);
    saveAccessToken(NEW_TOKEN);
    vi.restoreAllMocks();

    // 14일 중 10일이 지났으므로 4일만 남는다.
    expect(maxAges).toEqual([60 * 60 * 24 * 4]);
    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBe(NEW_TOKEN);
  });

  it("다시 로그인하면 기간을 처음부터 다시 잰다", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T00:00:00Z"));
    startAuthSession(OLD_TOKEN);

    vi.setSystemTime(new Date("2026-12-11T00:00:00Z"));
    const maxAges = captureMaxAge(AUTH_COOKIE_KEYS.ACCESS_TOKEN);
    startAuthSession(NEW_TOKEN);
    vi.restoreAllMocks();

    expect(maxAges).toEqual([60 * 60 * 24 * 14]);
  });
});

describe("reissueAccessToken: 탭 간 잠금", () => {
  it("Web Locks 를 지원하면 잠금을 잡은 상태로 재발급한다", async () => {
    const request = vi.fn(
      (_name: string, task: () => Promise<unknown>) => task(),
    );
    vi.stubGlobal("navigator", { ...navigator, locks: { request } });
    mockReissue();

    await expect(reissueAccessToken(OLD_TOKEN)).resolves.toBe(NEW_TOKEN);
    expect(request).toHaveBeenCalledWith("gif:auth-reissue", expect.any(Function));
  });
});

describe("authFetch", () => {
  it("토큰을 실어 보내고 401 이면 재발급한 토큰으로 다시 보낸다", async () => {
    login();
    stubPage();
    server.use(protectedApi("/file"));
    const reissue = mockReissue();

    const res = await authFetch(`${API_URL}/file`);

    expect(res.status).toBe(200);
    expect(reissue.count).toBe(1);
  });

  it("refresh token 도 만료됐으면 로그인으로 보내고 401 응답을 돌려준다", async () => {
    login();
    const location = stubPage("/forms");
    server.use(protectedApi("/file"));
    mockReissue(() => apiStatus(401));

    const res = await authFetch(`${API_URL}/file`);

    expect(res.status).toBe(401);
    expect(location.href).toBe("/signin?redirect=%2Fforms");
  });

  it("호출 측이 넘긴 헤더를 유지한다", async () => {
    login(NEW_TOKEN);
    let contentType: string | null = null;
    server.use(
      http.post(`${API_URL}/submit`, ({ request }) => {
        contentType = request.headers.get("Content-Type");
        return apiJson({ ok: true });
      }),
    );

    await authFetch(`${API_URL}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });

    expect(contentType).toBe("application/json");
  });
});

describe("logout", () => {
  const LOGOUT_URL = `${API_URL}/api/auth/logout`;

  it("로그아웃 전에 시작한 재발급의 응답이 늦게 와도 토큰을 다시 저장하지 않는다", async () => {
    login();
    stubPage();
    server.use(protectedApi(), http.post(LOGOUT_URL, () => apiStatus(204)));
    let respond!: () => void;
    const released = new Promise<void>((resolve) => {
      respond = resolve;
    });
    server.use(
      http.post(REISSUE_URL, async () => {
        await released;
        return apiJson({ accessToken: NEW_TOKEN, accessTokenExpiresIn: 3600 });
      }),
    );

    const pending = apiClient.get("/me").catch((e: unknown) => e);
    await new Promise((resolve) => setTimeout(resolve, 20));
    await logout();
    respond();
    const error = await pending;

    expect(error).toMatchObject({ response: { status: 401 } });
    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBeNull();
  });

  it("폐기가 실패해도 로그아웃 표시가 남아 다시 로그인하기 전까지 재발급하지 않는다", async () => {
    login();
    stubPage();
    server.use(protectedApi(), http.post(LOGOUT_URL, () => apiStatus(503)));
    const reissue = mockReissue();

    await logout();
    // 다른 탭이 토큰 없이 보낸 요청의 401
    await apiClient.get("/me").catch(() => undefined);

    expect(reissue.count).toBe(0);
    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBeNull();
  });

  it("다시 로그인하면 로그아웃 표시를 지워 재발급을 허용한다", async () => {
    setCookieValue(SIGNED_OUT_COOKIE_KEY, "1", { path: "/" });
    startAuthSession(OLD_TOKEN);
    stubPage();
    server.use(protectedApi());
    const reissue = mockReissue();

    const response = await apiClient.get("/me");

    expect(response.status).toBe(200);
    expect(reissue.count).toBe(1);
    expect(getCookieValue(SIGNED_OUT_COOKIE_KEY)).toBeNull();
  });

  it("폐기 요청이 일시적으로 실패하면 한 번 더 시도한다", async () => {
    login();
    let attempts = 0;
    server.use(
      http.post(LOGOUT_URL, () => {
        attempts += 1;
        return apiStatus(attempts === 1 ? 503 : 204);
      }),
    );

    await expect(logout()).resolves.toBe(true);
    expect(attempts).toBe(2);
  });

  it("서버에 refresh token 폐기를 요청하고 인증 쿠키를 지운다", async () => {
    login();
    let revoked = 0;
    server.use(
      http.post(`${API_URL}/api/auth/logout`, () => {
        revoked += 1;
        return apiStatus(204);
      }),
    );

    await logout();

    expect(revoked).toBe(1);
    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBeNull();
  });

  it("폐기 요청이 실패해도 인증 쿠키는 지운다", async () => {
    login();
    server.use(http.post(`${API_URL}/api/auth/logout`, () => apiStatus(503)));

    await logout();

    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBeNull();
  });
});

describe("discardIssuedSession: 콜백에서 로그인을 거부할 때", () => {
  const LOGOUT_URL = `${API_URL}/api/auth/logout`;

  it("방금 발급된 refresh token 을 폐기하고, 쓰던 계정의 인증 쿠키는 남긴다", async () => {
    login();
    let revoked = 0;
    server.use(
      http.post(LOGOUT_URL, () => {
        revoked += 1;
        return apiStatus(204);
      }),
    );

    await discardIssuedSession();

    expect(revoked).toBe(1);
    expect(getCookieValue(AUTH_COOKIE_KEYS.ACCESS_TOKEN)).toBe(OLD_TOKEN);
  });

  it("이후 쓰던 계정의 토큰이 만료돼도 거부한 계정의 토큰으로 재발급하지 않는다", async () => {
    login();
    const location = stubPage("/forms");
    server.use(protectedApi(), http.post(LOGOUT_URL, () => apiStatus(503)));
    const reissue = mockReissue();

    await discardIssuedSession();
    await apiClient.get("/me").catch(() => undefined);

    expect(reissue.count).toBe(0);
    expect(location.href).toBe("/signin?redirect=%2Fforms");
  });
});

"use client";

import { useTranslations } from "next-intl";
import { Suspense, useEffect, useRef, useState } from "react";

import {
  AUTH_COOKIE_DOMAIN,
  discardIssuedSession,
  startAuthSession,
} from "@repo/lib";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { useGetOAuthCallback, type OAuthProvider } from "@/entities/auth";
import {
  COOKIE_KEYS,
  EXTERNAL_SIGNUP_PATH,
  isExternalAllowedPath,
  OAUTH_SESSION_KEYS,
  PUBLIC_HOME_PATH,
} from "@/shared/constants";
import {
  buildSignupPath,
  deleteCookie,
  sanitizeReturnPath,
  setCookie,
} from "@/shared/utils";

// 3학년은 아이디어톤 대상이 아니므로 회원가입/로그인이 차단된다 (auth.callback.grade3Blocked).
// 백엔드는 403 으로 응답하며, 프론트에서도 방어적으로 학번을 확인한다.
// 교내(학생·선생님) 이메일로 Google 로그인하면 서버가 403 으로 막는다 (auth.callback.googleBlocked).

// 관리자(선생님·VOID)는 같은 로그인 페이지를 쓰지만 별도 앱인 admin 으로 보낸다.
// 토큰은 URL 에 싣지 않고 인증 쿠키(NEXT_PUBLIC_COOKIE_DOMAIN)로 admin 과 공유한다.
const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL?.replace(/\/+$/, "");

// 두 값은 빌드 시점에 들어가므로 빠지면 관리자 로그인이 조용히 실패한다. 원인을 콘솔에 남기기 위해 미리 검사한다.
// (필요한 환경변수는 apps/client/.env.example 참고)
const getAdminRedirectConfigError = (): string | null => {
  if (!ADMIN_URL) return "NEXT_PUBLIC_ADMIN_URL 이 설정되지 않았습니다.";

  let adminHost: string;
  try {
    adminHost = new URL(ADMIN_URL).hostname;
  } catch {
    return `NEXT_PUBLIC_ADMIN_URL 이 올바른 주소가 아닙니다: ${ADMIN_URL}`;
  }

  // 쿠키는 포트를 구분하지 않으므로 호스트 이름이 같으면 도메인 설정 없이도 공유된다.
  if (adminHost === window.location.hostname) return null;
  if (!AUTH_COOKIE_DOMAIN) {
    return `client(${window.location.hostname})와 admin(${adminHost}) 호스트가 달라 NEXT_PUBLIC_COOKIE_DOMAIN 이 필요합니다.`;
  }

  const domain = AUTH_COOKIE_DOMAIN.replace(/^\./, "");
  const covers = (host: string) => host === domain || host.endsWith(`.${domain}`);
  if (!covers(adminHost) || !covers(window.location.hostname)) {
    return `NEXT_PUBLIC_COOKIE_DOMAIN(${AUTH_COOKIE_DOMAIN})이 client·admin 호스트를 모두 포함하지 않습니다.`;
  }
  return null;
};

// 로그인을 시작할 때 저장한 제공자를 꺼낸다.
// 저장값이 없으면(다른 탭에서 시작 등) Google 콜백에만 붙는 scope 파라미터로 추정한다.
const consumeProvider = (searchParams: URLSearchParams): OAuthProvider => {
  const stored = sessionStorage.getItem(OAUTH_SESSION_KEYS.PROVIDER);
  sessionStorage.removeItem(OAUTH_SESSION_KEYS.PROVIDER);
  if (stored === "google" || stored === "dg") return stored;
  return searchParams.has("scope") ? "google" : "dg";
};

const setOrDeleteCookie = (name: string, value: string | null) => {
  if (value) setCookie(name, value);
  else deleteCookie(name);
};

const CallbackContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { mutateAsync: getOAuthCallback } = useGetOAuthCallback();
  const t = useTranslations("auth.callback");

  const [error, setError] = useState<string | null>(null);
  const hasRequested = useRef(false);
  // t 참조가 바뀌어 effect 가 재실행되면 리다이렉트 타이머만 지워지므로 ref 로 읽는다.
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const handleCallback = async () => {
      if (hasRequested.current) return;
      hasRequested.current = true;
      const t = tRef.current;

      const provider = consumeProvider(new URLSearchParams(searchParams));

      try {
        const code = searchParams.get("code");
        const state = searchParams.get("state");

        if (!code || !state) throw new Error(t("missingCode"));

        const { data } = await getOAuthCallback({ provider, code, state });
        // 아래에서 로그인을 거부하는 분기는 서버가 방금 심은 refresh token 을 먼저 폐기한다.
        // (그대로 두면 이전 계정의 accessToken 이 만료될 때 거부한 계정의 토큰으로 재발급된다)
        const isExternal = data.accountType === "EXTERNAL";
        // adminRole 은 첫 로그인한 선생님이면 null 이므로 role 로 먼저 판단한다.
        const isAdmin = data.role === "ADMIN";

        if (isAdmin) {
          const configError = getAdminRedirectConfigError();
          if (configError) {
            console.error(`[관리자 로그인] ${configError}`);
            await discardIssuedSession();
            throw new Error(t("error"));
          }
        }

        if (!isExternal && !isAdmin && data.studentNumber?.startsWith("3")) {
          await discardIssuedSession();
          throw new Error(t("grade3Blocked"));
        }

        startAuthSession(data.accessToken);
        // 이전 계정의 값이 남지 않도록 응답에 없으면 지운다.
        setOrDeleteCookie(COOKIE_KEYS.ACCOUNT_TYPE, data.accountType);
        setOrDeleteCookie(COOKIE_KEYS.CLIENT_ROLE, data.clientRole);
        // QueryClient가 앱 전체에서 하나라 로그아웃 없이 계정이 바뀌어도
        // 이전 계정의 isLiked·isMine 등이 남지 않도록 캐시를 비운다.
        queryClient.clear();

        if (isAdmin) {
          // 가입을 마친 관리자는 메인, 첫 로그인한 선생님은 관리자 가입 화면으로 보낸다.
          window.location.replace(
            data.adminRole ? `${ADMIN_URL}/` : `${ADMIN_URL}/signup`,
          );
          return;
        }

        // 서버가 검증했지만 프론트에서도 내부 상대 경로만 허용한다.
        const returnTo = sanitizeReturnPath(data.returnTo);

        if (isExternal) {
          // 외부 사용자는 포지션 선택 없이 공개 페이지·허용된 기능만 이용한다.
          const canReturn =
            returnTo && isExternalAllowedPath(returnTo.split(/[?#]/)[0]);
          const nextPath = canReturn ? returnTo : PUBLIC_HOME_PATH;
          // 첫 가입이면 이름·휴대전화번호·약관 동의를 받은 뒤 원래 페이지로 돌아온다.
          // 필드가 없으면(프로필 API 배포 전 서버) 가입 화면에 갇히지 않도록 완료로 본다.
          router.replace(
            data.profileCompleted === false
              ? buildSignupPath(nextPath, EXTERNAL_SIGNUP_PATH)
              : nextPath,
          );
          return;
        }

        if (data.clientRole) {
          router.replace(returnTo ?? "/");
          return;
        }
        // 첫 로그인이면 회원가입을 마친 뒤 원래 페이지로 돌아오도록 경로를 넘긴다.
        router.replace(buildSignupPath(returnTo));
      } catch (err) {
        const status = (err as { response?: { status?: number } })?.response
          ?.status;
        const axiosMessage =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message;
        // 403 은 3학년 차단·승인 대기 선생님 등 사유가 여러 가지라 서버 메시지를 우선 보여준다.
        // 메시지가 없을 때만 제공자별 기본 문구(DataGSM: 3학년 차단, Google: 교내 계정 차단)를 쓴다.
        const message =
          status === 403
            ? (axiosMessage ??
              (provider === "google" ? t("googleBlocked") : t("grade3Blocked")))
            : (axiosMessage ??
              (err instanceof Error
                ? err.message
                : t("error")));
        setError(message);
        toast.error(message);
        timeoutId = setTimeout(() => router.replace("/signin"), 3000);
      }
    };

    void handleCallback();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [router, searchParams, getOAuthCallback, queryClient]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <div className="bg-white rounded-[20px] shadow-new px-10 py-12 flex flex-col items-center gap-4 w-[400px] text-center">
        {error ? (
          <>
            <p className="text-base font-semibold text-red-500">{t("failed")}</p>
            <p className="text-sm text-gray-800">{error}</p>
            <p className="text-xs text-gray-500">
              {t("redirecting")}
            </p>
          </>
        ) : (
          <>
            <p className="text-base font-semibold text-black">{t("processing")}</p>
            <p className="text-sm text-gray-600">{t("wait")}</p>
          </>
        )}
      </div>
    </main>
  );
};

const CallbackFallback = () => {
  const t = useTranslations("auth.callback");
  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <div className="bg-white rounded-[20px] shadow-new px-10 py-12 flex flex-col items-center gap-4 w-[400px] text-center">
        <p className="text-base font-semibold text-black">{t("processing")}</p>
        <p className="text-sm text-gray-600">{t("wait")}</p>
      </div>
    </main>
  );
};

export default function CallbackPage() {
  return (
    <Suspense fallback={<CallbackFallback />}>
      <CallbackContent />
    </Suspense>
  );
}

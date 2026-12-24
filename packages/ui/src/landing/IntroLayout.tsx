import type { ReactNode } from "react";
import IntroHeader from "./IntroHeader";
import IntroFooter from "./IntroFooter";

interface IntroLayoutProps {
  children: ReactNode;
  /** 로그아웃 후 이동할 경로 */
  signinHref?: string;
  /** 공개 프로젝트 목록 경로 — 전달하면 메뉴에 "프로젝트 둘러보기"가 추가된다 */
  projectsHref?: string;
  /** 언어 전환(JP/KR) 버튼 노출 여부 */
  showLanguageToggle?: boolean;
  /** 로그인 상태 — 헤더의 로그인 버튼이 서비스 바로가기로 바뀐다 */
  isLoggedIn?: boolean;
}

/**
 * /intro 하위 페이지 공통 레이아웃. 고정 헤더 + 콘텐츠 + 푸터를 감싼다.
 */
export default function IntroLayout({
  children,
  signinHref = "/signin",
  projectsHref,
  showLanguageToggle = false,
  isLoggedIn = false,
}: IntroLayoutProps) {
  return (
    <div className="gif-intro min-h-screen w-full overflow-x-hidden bg-white text-gray-900">
      <IntroHeader
        signinHref={signinHref}
        projectsHref={projectsHref}
        showLanguageToggle={showLanguageToggle}
        isLoggedIn={isLoggedIn}
      />
      {children}
      <IntroFooter />
    </div>
  );
}

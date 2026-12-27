import { cookies } from "next/headers";

import { IntroLayout } from "@repo/ui";

import { COOKIE_KEYS, PUBLIC_HOME_PATH } from "@/shared/constants";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 로그인 상태면 헤더의 로그인 버튼을 서비스 바로가기로 바꾼다.
  const isLoggedIn = (await cookies()).has(COOKIE_KEYS.ACCESS_TOKEN);

  return (
    <IntroLayout
      signinHref={isLoggedIn ? "/" : "/signin"}
      projectsHref={PUBLIC_HOME_PATH}
      showLanguageToggle
      isLoggedIn={isLoggedIn}
    >
      {children}
    </IntroLayout>
  );
}

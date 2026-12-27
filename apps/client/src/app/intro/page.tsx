import { cookies } from "next/headers";

import { LandingView } from "@repo/ui";

import { COOKIE_KEYS, PUBLIC_HOME_PATH } from "@/shared/constants";

export default async function IntroPage() {
  // 이미 로그인했다면 "시작하기"가 로그인 페이지 대신 서비스 홈으로 이동한다.
  // 홈(/)은 proxy가 계정 유형에 맞게(재학생 대시보드·외부 사용자 공개 목록) 보내준다.
  const isLoggedIn = (await cookies()).has(COOKIE_KEYS.ACCESS_TOKEN);

  return (
    <LandingView
      signinHref={isLoggedIn ? "/" : "/signin"}
      projectsHref={PUBLIC_HOME_PATH}
      voteHref="/vote"
    />
  );
}

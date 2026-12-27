import { cookies } from "next/headers";
import { Suspense } from "react";

import { Navbar, CLIENT_NAV_ITEMS, type NavItem } from "@repo/ui";

import { AuthSessionProvider, isAccountType } from "@/entities/auth";
import { COOKIE_KEYS, PUBLIC_HOME_PATH } from "@/shared/constants";

import StudentTermsGuard from "./StudentTermsGuard";

// 1. Next.js전용 Script 컴포넌트를 import 합니다.
import Script from "next/script";

// 비로그인 사용자는 소개 페이지와 공개 프로젝트 목록을 이용한다.
// 소개(/intro)에서 프로젝트 목록으로 넘어온 뒤 다시 돌아갈 수 있도록 소개를 맨 앞에 둔다.
const PUBLIC_NAV_ITEMS: NavItem[] = [
  { labelKey: "intro", path: "/intro" },
  { labelKey: "projects", path: PUBLIC_HOME_PATH },
];

// 외부 사용자(Google 로그인)는 공개 메뉴에 더해 투표·역량검사·띤 꾸미기·마이페이지를 이용한다.
const EXTERNAL_NAV_ITEMS: NavItem[] = [
  ...PUBLIC_NAV_ITEMS,
  { labelKey: "vote", path: "/vote", section: "activity" },
  { labelKey: "assessment", path: "/assessment", section: "experience" },
  { labelKey: "thyn", path: "/thyn", section: "experience" },
  { labelKey: "mypage", path: "/mypage", section: "account" },
];

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 공개 페이지(프로젝트 목록·상세)도 이 레이아웃을 쓰므로 로그인 상태에 따라 메뉴를 나눈다.
  const cookieStore = await cookies();
  const isLoggedIn = cookieStore.has(COOKIE_KEYS.ACCESS_TOKEN);
  const rawAccountType = cookieStore.get(COOKIE_KEYS.ACCOUNT_TYPE)?.value;
  const accountType = isAccountType(rawAccountType) ? rawAccountType : null;
  const isExternal = isLoggedIn && accountType === "EXTERNAL";
  const isPublicOnly = !isLoggedIn || isExternal;
  const navItems = !isLoggedIn
    ? PUBLIC_NAV_ITEMS
    : isExternal
      ? EXTERNAL_NAV_ITEMS
      : CLIENT_NAV_ITEMS;

  // QueryClient·Toaster 등 Providers는 루트 레이아웃에서 한 번만 렌더링한다.
  return (
    <AuthSessionProvider isLoggedIn={isLoggedIn} accountType={accountType}>
      {/* 2. Google Tag Manager 스크립트 추가 */}
      <Script
        id="gtm-script"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-NHGV58D6');
          `,
        }}
      />

      {/* 3. Google Tag Manager (noscript) 추가 */}
      <noscript>
        <iframe
          src="https://www.googletagmanager.com/ns.html?id=GTM-NHGV58D6"
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>

      <Navbar
        navItems={navItems}
        isGuest={!isLoggedIn}
        // 외부 사용자는 양식·제출 등 알림 대상 기능을 쓰지 않으므로 알림을 끈다.
        showNotifications={!isExternal}
        homePath={isPublicOnly ? PUBLIC_HOME_PATH : "/"}
        showLanguageToggle
      />
      {/* 약관에 동의하지 않은 재학생은 어느 페이지로 들어와도 약관 화면으로 보낸다. */}
      <Suspense fallback={null}>
        <StudentTermsGuard enabled={isLoggedIn && !isExternal} />
      </Suspense>
      <main className="pt-14 md:pt-0 md:pl-[220px]">{children}</main>
    </AuthSessionProvider>
  );
}

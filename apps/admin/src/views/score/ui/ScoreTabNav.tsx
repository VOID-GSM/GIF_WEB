"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGetMyInfo } from "@/entities/mypage";
import { canViewScoreResults } from "./permissions";

// 심사가 학년별 1·2·3등 순위 선정으로 바뀌어 "평가 기준" 탭은 숨겼다(#285).
const VOTE_TAB = { label: "순위 투표", href: "/score" };

// 득표 집계·투표 현황은 아이디어 페스티벌 담당(MASTER)에게만 탭을 보여준다.
const RESULT_TABS = [
  { label: "득표 집계", href: "/score/collection" },
  { label: "투표 현황", href: "/score/voters" },
];

export default function ScoreTabNav() {
  const pathname = usePathname();
  const { data: myInfo } = useGetMyInfo();
  const tabs = canViewScoreResults(myInfo)
    ? [VOTE_TAB, ...RESULT_TABS]
    : [VOTE_TAB];

  function isActive(href: string) {
    if (href === "/score") return pathname === "/score";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <nav
      className="flex w-full gap-1 overflow-x-auto overflow-y-hidden border-b border-gray-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="심사 탭"
    >
      {tabs.map(({ label, href }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative -mb-px whitespace-nowrap px-4 pb-3 pt-1 text-[15px] font-semibold transition-colors ${
              active
                ? "text-gray-900 dark:text-white"
                : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            {label}
            {active && (
              // 라우트 이동마다 새로 마운트되므로 CSS 애니메이션이 매번 자동 재생된다.
              <span className="animate-tab-underline absolute inset-x-2 bottom-0 h-[3px] origin-center rounded-full bg-yellow-600" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

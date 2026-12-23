"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// 심사가 학년별 1·2·3등 순위 선정으로 바뀌어 "평가 기준" 탭은 숨겼다(#285).
const TABS = [
  { label: "순위 선정", href: "/score" },
  { label: "득표 집계", href: "/score/collection" },
] as const;

export default function ScoreTabNav() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/score") return pathname === "/score";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <nav className="flex gap-6 w-full">
      {TABS.map(({ label, href }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            className={`relative pb-1 text-xl sm:text-2xl font-bold whitespace-nowrap transition-colors ${
              active ? "text-black" : "text-gray-400"
            }`}
          >
            {label}
            {active && (
              // 라우트 이동마다 새로 마운트되므로 CSS 애니메이션이 매번 자동 재생된다.
              <span className="animate-tab-underline absolute inset-x-0 bottom-0 h-0.5 origin-center bg-yellow-600" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

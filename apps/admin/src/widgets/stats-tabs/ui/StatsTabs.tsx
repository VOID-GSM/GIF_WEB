"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { canManageComments, useGetMyInfo } from "@/entities/mypage";

const TAB_BAR_CLASS = "mb-2.5 flex shrink-0 items-center gap-1 border-b border-gray-200";
const TAB_CLASS = "relative px-3 py-2.5 text-[14px] font-medium transition-colors";

const TABS = [
  { label: "프로젝트 통계", href: "/stats" },
  { label: "댓글 관리", href: "/stats/comments" },
  { label: "회고록 글 신고", href: "/stats/retrospectives" },
  { label: "회고록 댓글 신고", href: "/stats/retrospective-comments" },
];

// 통계 페이지 상단 탭 — 댓글 관리는 VOID 권한 계정(또는 운영 계정)만 쓰므로
// 그 외 계정에게는 탭 자체를 보여주지 않는다.
export default function StatsTabs() {
  const pathname = usePathname();
  const { data: myInfo, isLoading } = useGetMyInfo();

  // 권한을 확인하는 동안에는 탭 바와 같은 높이의 빈 자리를 둬서,
  // 응답이 온 뒤 탭이 생기면서 아래 내용이 밀리지 않게 한다.
  if (isLoading) {
    return (
      <div className={`${TAB_BAR_CLASS} invisible`} aria-hidden>
        <span className={TAB_CLASS}>{TABS[0].label}</span>
      </div>
    );
  }

  if (!canManageComments(myInfo)) return null;

  return (
    <div className={TAB_BAR_CLASS}>
      {TABS.map((tab) => {
        const isActive =
          tab.href === "/stats" ? pathname === "/stats" : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`${TAB_CLASS} ${
              isActive ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            {tab.label}
            {isActive && (
              <span className="animate-tab-underline absolute inset-x-0 -bottom-px h-[2px] origin-center rounded-full bg-yellow-600" />
            )}
          </Link>
        );
      })}
    </div>
  );
}

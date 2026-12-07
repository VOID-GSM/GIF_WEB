"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useGetMyInfo } from "@/entities/mypage";
import { PRIVILEGED_ADMIN_EMAIL } from "@/shared/constants";

const TABS = [
  { label: "프로젝트 통계", href: "/stats" },
  { label: "댓글 관리", href: "/stats/comments" },
];

// 통계 페이지 상단 탭 — 댓글 관리는 VOID 권한 계정(또는 운영 계정)만 쓰므로
// 그 외 계정에게는 탭 자체를 보여주지 않는다.
export default function StatsTabs() {
  const pathname = usePathname();
  const { data: myInfo } = useGetMyInfo();
  const canManageComments =
    myInfo?.adminRole === "VOID" || myInfo?.email === PRIVILEGED_ADMIN_EMAIL;

  if (!canManageComments) return null;

  return (
    <div className="mb-2.5 flex shrink-0 items-center gap-1 border-b border-gray-200">
      {TABS.map((tab) => {
        const isActive =
          tab.href === "/stats" ? pathname === "/stats" : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`relative px-3 py-2.5 text-[14px] font-medium transition-colors ${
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

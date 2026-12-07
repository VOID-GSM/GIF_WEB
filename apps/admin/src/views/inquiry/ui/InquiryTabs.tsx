"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { canManageInquiry, useGetMyInfo } from "@/entities/mypage";

const TABS = [
  { label: "문의하기", href: "/inquiry" },
  { label: "내 문의 내역", href: "/inquiry/my" },
];

// 문의 관리(답변)는 운영 계정만 쓸 수 있어서, 그 계정에게만 탭을 덧붙인다.
const ADMIN_TAB = { label: "문의 관리", href: "/inquiry/admin" };

export default function InquiryTabs() {
  const pathname = usePathname();
  const { data: myInfo } = useGetMyInfo();
  const tabs = canManageInquiry(myInfo) ? [...TABS, ADMIN_TAB] : TABS;

  return (
    <div className="mb-2.5 flex items-center gap-1 border-b border-gray-200">
      {tabs.map((tab) => {
        const isActive =
          tab.href === "/inquiry"
            ? pathname === "/inquiry"
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`relative px-3 py-2.5 text-[14px] font-medium transition-colors ${
              isActive
                ? "text-gray-900"
                : "text-gray-400 hover:text-gray-600"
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

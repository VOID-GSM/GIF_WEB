"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useGetMyInfo } from "@/entities/mypage";

import { canManageAwardSettings, canViewAwardResult } from "./permissions";

export default function VoteTabNav() {
  const pathname = usePathname();
  const { data: myInfo } = useGetMyInfo();

  const tabs = [
    { label: "투표", href: "/vote", visible: true },
    { label: "결과", href: "/vote/result", visible: canViewAwardResult(myInfo) },
    {
      label: "설정",
      href: "/vote/settings",
      visible: canManageAwardSettings(myInfo),
    },
  ].filter((tab) => tab.visible);

  return (
    <nav className="flex w-full gap-6">
      {tabs.map(({ label, href }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`relative pb-1 text-xl font-bold whitespace-nowrap transition-colors sm:text-2xl ${
              active ? "text-black" : "text-gray-400"
            }`}
          >
            {label}
            {active && (
              <span className="animate-tab-underline absolute inset-x-0 bottom-0 h-0.5 origin-center bg-yellow-600" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

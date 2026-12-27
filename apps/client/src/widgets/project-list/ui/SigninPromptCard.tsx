"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { buildSigninPath } from "@/shared/utils";

// 비로그인 사용자에게 보이는 로그인 안내 배너 — 목록 위에 가로로 놓여 목록이 화면 폭을 다 쓰게 한다.
// 로그인 후 지금 페이지로 돌아온다.
export default function SigninPromptCard() {
  const t = useTranslations("project.signinPrompt");
  const pathname = usePathname();

  return (
    <section className="flex w-full flex-col gap-4 rounded-[16px] border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-[16px] font-semibold tracking-[-0.4px] text-gray-900">
          {t("title")}
        </h2>
        <p className="text-[13px] leading-relaxed text-gray-500">
          {t("description")}
        </p>
      </div>
      <Link
        href={buildSigninPath(pathname)}
        className="flex h-[40px] shrink-0 items-center justify-center rounded-[10px] bg-yellow-600 px-5 text-[14px] font-bold text-gray-900 transition-opacity hover:opacity-90"
      >
        {t("signin")}
      </Link>
    </section>
  );
}

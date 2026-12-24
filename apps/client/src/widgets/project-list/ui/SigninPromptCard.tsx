"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { buildSigninPath } from "@/shared/utils";

// 비로그인 사용자에게 보이는 로그인 안내 카드 — 로그인 후 지금 페이지로 돌아온다.
export default function SigninPromptCard() {
  const t = useTranslations("project.signinPrompt");
  const pathname = usePathname();

  return (
    <section className="w-full rounded-[20px] border border-gray-200 bg-white p-6">
      <span className="text-[13px] font-medium text-gray-400">{t("label")}</span>
      <h2 className="mt-1 text-[19px] font-bold tracking-[-0.5px] text-gray-900">
        {t("title")}
      </h2>
      <p className="mt-3 break-keep text-[14px] leading-relaxed text-gray-500">
        {t("description")}
      </p>
      <Link
        href={buildSigninPath(pathname)}
        className="mt-5 flex h-11 w-full items-center justify-center rounded-full bg-gray-900 text-[14px] font-semibold text-white transition-colors hover:bg-gray-800 dark:bg-yellow-600 dark:text-[#171717] dark:hover:bg-yellow-500"
      >
        {t("signin")}
      </Link>
    </section>
  );
}

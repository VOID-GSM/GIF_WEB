"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { setCookieValue } from "@repo/lib";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  type Locale,
} from "@repo/i18n";

// 지금 언어를 바로 알 수 있도록 두 언어를 나란히 두고 현재 언어를 채워서 보여준다.
const OPTIONS: { locale: Locale; label: string }[] = [
  { locale: "ko", label: "KO" },
  { locale: "ja", label: "JA" },
];

interface LanguageToggleProps {
  className?: string;
}

export default function LanguageToggle({ className = "" }: LanguageToggleProps) {
  const t = useTranslations("language");
  const router = useRouter();
  const rawLocale = useLocale();
  const locale: Locale = OPTIONS.some((option) => option.locale === rawLocale)
    ? (rawLocale as Locale)
    : DEFAULT_LOCALE;
  const [isPending, startTransition] = useTransition();

  const changeLocale = (next: Locale) => {
    if (next === locale) return;
    setCookieValue(LOCALE_COOKIE, next, {
      path: "/",
      maxAge: LOCALE_COOKIE_MAX_AGE,
      sameSite: "Lax",
    });
    // 서버 컴포넌트를 다시 렌더링해 새 언어의 메시지를 받아온다.
    startTransition(() => router.refresh());
  };

  return (
    <div
      role="radiogroup"
      aria-label={t("select")}
      aria-busy={isPending}
      className={`grid h-8 grid-cols-2 gap-0.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5 ${
        isPending ? "opacity-60" : ""
      } ${className}`}
    >
      {OPTIONS.map((option) => {
        const isActive = option.locale === locale;
        return (
          <button
            key={option.locale}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={t("switchTo", { locale: option.locale })}
            title={t("switchTo", { locale: option.locale })}
            disabled={isPending}
            onClick={() => changeLocale(option.locale)}
            className={`flex min-w-[34px] cursor-pointer items-center justify-center rounded-full px-2 text-[12px] font-bold tracking-wide transition-colors disabled:cursor-wait ${
              isActive
                ? "bg-[var(--color-gray-900)] text-[var(--color-white)] dark:bg-[var(--color-white)] dark:text-[var(--color-gray-900)]"
                : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import Moon from "../svg/Moon";
import Sun from "../svg/Sun";
import LanguageToggle from "../widgets/Language/ui/LanguageToggle";
import { useTheme } from "../widgets/Theme/model/ThemeContext";
import { INTRO_NAV } from "./data";

/** 라이트 ↔ 다크를 한 번에 바꾸는 아이콘 버튼. 지금 테마의 반대쪽 아이콘을 보여준다. */
function ThemeSwitch({ onHero = false }: { onHero?: boolean }) {
  const t = useTranslations("theme");
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const label = t(isDark ? "light" : "dark");

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={`flex h-7 w-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
        onHero
          ? "text-[#ffffff]/75 hover:text-[#ffffff]"
          : "text-gray-500 hover:text-gray-900"
      }`}
    >
      {isDark ? (
        <Sun className="h-[15px] w-[15px]" />
      ) : (
        <Moon className="h-[15px] w-[15px]" />
      )}
    </button>
  );
}

/** 소개 페이지 밖(공개 프로젝트 목록)으로 나가는 링크임을 알리는 화살표 */
const ArrowUpRight = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    className="h-3.5 w-3.5"
  >
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

interface IntroHeaderProps {
  /** 로그인 페이지 경로 */
  signinHref?: string;
  /** 공개 프로젝트 목록 경로 (client 전용) */
  projectsHref?: string;
  /** 언어 전환(JP/KR) 버튼 노출 여부 */
  showLanguageToggle?: boolean;
  /** 로그인 상태면 로그인 버튼 대신 서비스 바로가기 문구를 보여준다 (signinHref도 홈 경로로 넘긴다) */
  isLoggedIn?: boolean;
}

export default function IntroHeader({
  signinHref = "/signin",
  projectsHref,
  showLanguageToggle = false,
  isLoggedIn = false,
}: IntroHeaderProps) {
  const t = useTranslations("intro.nav");
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  // 메인(/intro) 맨 위에서는 헤더가 사진 히어로 위에 떠 있으므로 투명 배경 + 흰 글자로 보여준다.
  const onHero = pathname === "/intro" && !scrolled && !isOpen;
  // 스크롤이 시작되면 하단 경계선을 보여 콘텐츠와 구분한다.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 페이지를 이동하면 모바일 메뉴를 닫는다.
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300 ${
        onHero
          ? "border-transparent bg-transparent backdrop-blur-none"
          : scrolled || isOpen
            ? "border-gray-200 bg-white/85 dark:bg-[#0a0a0a]/80"
            : "border-transparent bg-white/60 dark:bg-[#0a0a0a]/60"
      }`}
    >
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4 px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* 로고 → 메인 */}
        <Link
          href="/intro"
          className="flex items-center justify-self-start transition hover:opacity-80"
        >
          <Image
            src="/logo.png"
            alt="GIF"
            width={52}
            height={34}
            loading="eager"
            style={{ width: 52, height: 34 }}
          />
        </Link>

        {/* 데스크톱 메뉴 — 그리드 가운데 칸이라 양옆 요소와 겹치지 않는다 */}
        <nav className="hidden items-center gap-1 lg:flex">
          {INTRO_NAV.map(({ labelKey, path }) => {
            const active = pathname === path;
            return (
              <Link
                key={path}
                href={path}
                aria-current={active ? "page" : undefined}
                className={`relative whitespace-nowrap rounded-full px-3 py-2 text-[15px] xl:px-3.5 font-medium transition-colors ${
                  onHero
                    ? active
                      ? "text-[#ffffff]"
                      : "text-[#ffffff]/70 hover:text-[#ffffff]"
                    : active
                      ? "text-gray-900"
                      : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {t(labelKey)}
                {active && (
                  <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-yellow-600" />
                )}
              </Link>
            );
          })}
          {projectsHref && (
            <Link
              href={projectsHref}
              className={`ml-2 inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[14px] font-semibold transition-colors ${
                onHero
                  ? "bg-white/15 text-[#ffffff] hover:bg-white/25"
                  : "bg-gray-100 text-gray-900 hover:bg-gray-200"
              }`}
            >
              {t("projectsShort")}
              <ArrowUpRight />
            </Link>
          )}
        </nav>

        {/* 언어·테마 + 로그인 + 모바일 메뉴 버튼 */}
        <div className="flex items-center gap-2 justify-self-end">
          <div
            className={`flex items-center rounded-full border p-0.5 transition-colors ${
              onHero ? "border-white/25" : "border-gray-200"
            }`}
          >
            {showLanguageToggle && (
              <>
                <LanguageToggle
                  className={`h-7 min-w-[36px] border-0! bg-transparent! px-2 text-[12px] ${
                    onHero ? "text-[#ffffff]/75! hover:text-[#ffffff]!" : ""
                  }`}
                />
                <span
                  className={`h-3.5 w-px ${onHero ? "bg-white/25" : "bg-gray-200"}`}
                />
              </>
            )}
            <ThemeSwitch onHero={onHero} />
          </div>
          <Link
            href={signinHref}
            className={`hidden h-9 items-center whitespace-nowrap rounded-full px-4 text-[14px] font-semibold transition active:scale-95 lg:inline-flex ${
              onHero
                ? "bg-[#ffffff] text-[#1a1a1a] hover:bg-[#ffffff]/90"
                : "bg-gray-900 text-white hover:bg-gray-800 dark:bg-yellow-600 dark:text-[#171717] dark:hover:bg-yellow-500"
            }`}
          >
            {t(isLoggedIn ? "goApp" : "signin")}
          </Link>
          <button
            type="button"
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition lg:hidden ${
              onHero ? "text-[#ffffff]" : "text-gray-700 hover:bg-gray-100"
            }`}
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={t("openMenu")}
            aria-expanded={isOpen}
          >
            {/* 햄버거 ↔ X 로 변하는 아이콘 */}
            <span className="relative block h-3.5 w-5">
              <span
                className={`absolute left-0 h-[2px] w-5 rounded-full bg-current transition-all duration-300 ${
                  isOpen ? "top-1.5 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-1.5 h-[2px] w-5 rounded-full bg-current transition-opacity duration-200 ${
                  isOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 h-[2px] w-5 rounded-full bg-current transition-all duration-300 ${
                  isOpen ? "top-1.5 -rotate-45" : "top-3"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* 모바일·태블릿 드롭다운 메뉴 */}
      <div
        className={`grid overflow-hidden transition-[grid-template-rows] duration-300 ease-out lg:hidden ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 pb-5 pt-2">
            {INTRO_NAV.map(({ labelKey, path }) => (
              <Link
                key={path}
                href={path}
                onClick={() => setIsOpen(false)}
                className={`rounded-xl px-3 py-3 text-[16px] font-medium transition-colors ${
                  pathname === path
                    ? "bg-gray-100 text-gray-900"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {t(labelKey)}
              </Link>
            ))}
            {projectsHref && (
              <Link
                href={projectsHref}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-1.5 rounded-xl px-3 py-3 text-[16px] font-semibold text-gray-900 transition-colors hover:bg-gray-100"
              >
                {t("projectsShort")}
                <ArrowUpRight />
              </Link>
            )}
            <Link
              href={signinHref}
              onClick={() => setIsOpen(false)}
              className="mt-2 flex h-12 items-center justify-center rounded-full bg-gray-900 text-[15px] font-semibold text-white dark:bg-yellow-600 dark:text-[#171717]"
            >
              {t(isLoggedIn ? "goApp" : "signin")}
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

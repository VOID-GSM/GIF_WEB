"use client";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { NavItem, NavSection, SidebarProps } from "../model/type";
import { buildSigninPath, getCurrentPath, logout } from "@repo/lib";
import ThemeToggle from "../../Theme/ui/ThemeToggle";
import Logout from "../../../svg/Logout";
import NotificationBell from "../../Notification/ui/NotificationBell";
import LanguageToggle from "../../Language/ui/LanguageToggle";
import NavIcon from "./NavIcon";

// 본문에 그릴 섹션 순서 — 섹션이 없는 항목이 맨 위, "account" 는 하단 계정 영역에 따로 그린다.
const BODY_SECTIONS: Array<NavSection | undefined> = [
  undefined,
  "activity",
  "evaluation",
  "manage",
  "experience",
];

export default function Sidebar({
  navItems,
  isOpen,
  onClose,
  isGuest = false,
  showNotifications = true,
  homePath = "/",
  showLanguageToggle = false,
}: SidebarProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    onClose();
    router.replace("/signin");
    router.refresh();
  };

  // 로그인 후 지금 보던 페이지로 돌아올 수 있도록 현재 경로를 함께 넘긴다.
  const handleSignin = () => {
    onClose();
    router.push(buildSigninPath(getCurrentPath()));
  };

  const navigate = (path: string) => {
    router.push(path);
    onClose();
  };

  // 경로가 겹치는 항목(예: /inquiry, /inquiry/admin)이 동시에 활성화되지 않도록
  // 현재 경로에 매칭되는 항목 중 가장 구체적인(긴) 경로 하나만 활성으로 고른다.
  const activePath = navItems
    .map(({ path }) => path)
    .filter((path) =>
      path === "/"
        ? pathname === "/"
        : pathname === path || pathname.startsWith(`${path}/`),
    )
    .sort((a, b) => b.length - a.length)[0];

  const groups = BODY_SECTIONS.map((section) => ({
    section,
    items: navItems.filter((item) => item.section === section),
  })).filter(({ items }) => items.length > 0);
  const accountItems = navItems.filter((item) => item.section === "account");

  const renderItem = ({ labelKey, path }: NavItem, compact = false) => {
    const isActive = path === activePath;

    return (
      <li key={path}>
        <button
          type="button"
          onClick={() => navigate(path)}
          aria-current={isActive ? "page" : undefined}
          className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 text-left outline-none transition-colors duration-150 ${
            compact ? "h-9 text-[14px]" : "h-10 text-[15px]"
          } ${
            isActive
              ? "bg-yellow-100 font-semibold text-gray-900"
              : "font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus-visible:bg-gray-100"
          }`}
        >
          <NavIcon
            name={labelKey}
            strokeWidth={isActive ? 2 : 1.8}
            className={`shrink-0 ${compact ? "h-[18px] w-[18px]" : "h-5 w-5"} ${
              isActive ? "text-gray-600" : "text-gray-400"
            }`}
          />
          <span className="truncate">{t(labelKey)}</span>
        </button>
      </li>
    );
  };

  return (
    <nav
      className={`fixed top-0 left-0 z-[100] flex h-screen w-[220px] flex-col border-r border-gray-200 bg-white px-3 py-6
        transition-transform duration-300 ease-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
    >
      <div className="mb-6 flex items-center justify-between px-3">
        <button
          type="button"
          className="flex cursor-pointer items-center transition hover:opacity-80"
          onClick={() => navigate(homePath)}
        >
          <Image
            src="/logo.png"
            alt="logo"
            width={56}
            height={37}
            loading="eager"
            style={{ width: 56, height: 37 }}
          />
        </button>

        {/* 모바일에서는 상단 헤더(Navbar)에 벨이 있으므로 사이드바에서는 숨긴다. */}
        {!isGuest && showNotifications && (
          <NotificationBell align="left" className="hidden md:block" />
        )}
      </div>

      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1">
        {groups.map(({ section, items }) => (
          <div key={section ?? "top"} className="flex flex-col gap-1">
            {section && (
              <p className="px-3 pb-1 text-[12px] font-semibold tracking-[0.2px] text-gray-400">
                {t(`sections.${section}`)}
              </p>
            )}
            <ul className="flex flex-col gap-0.5">
              {items.map((item) => renderItem(item))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-col gap-2 border-t border-gray-100 pt-3">
        {(accountItems.length > 0 || !isGuest) && (
          <ul className="flex flex-col gap-0.5">
            {accountItems.map((item) => renderItem(item, true))}
            {!isGuest && (
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-9 w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 text-left text-[14px] font-medium text-gray-600 outline-none transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 focus-visible:bg-gray-100"
                >
                  <Logout
                    className="h-[18px] w-[18px] shrink-0 p-[1.5px] text-gray-400"
                    aria-hidden="true"
                  />
                  <span className="truncate">{t("logout")}</span>
                </button>
              </li>
            )}
          </ul>
        )}

        {isGuest && (
          <button
            type="button"
            onClick={handleSignin}
            className="flex h-[40px] w-full cursor-pointer items-center justify-center rounded-[10px] border border-yellow-600 bg-yellow-50 text-[13px] font-bold text-gray-900 outline-none transition-colors hover:bg-yellow-100 focus-visible:bg-yellow-100"
          >
            {t("signin")}
          </button>
        )}
        {/* 언어·테마 설정 — 두 컨트롤을 같은 높이·모양으로 한 줄에 둔다 */}
        <div className="flex items-center gap-2 px-1 pt-1">
          {showLanguageToggle && <LanguageToggle className="flex-1" />}
          <ThemeToggle className="flex-1" />
        </div>
      </div>
    </nav>
  );
}

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { INTRO_NAV, VOID_GITHUB } from "./data";
import { GithubIcon } from "./styles";

const CONTACT_EMAIL = "teamvoid0107@gmail.com";

export default function IntroFooter() {
  const t = useTranslations("intro");
  return (
    <footer className="border-t border-gray-200">
      <div className="mx-auto max-w-6xl px-6 pb-10 pt-16">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between">
          {/* 브랜드 */}
          <div className="max-w-sm">
            <Image
              src="/logo.png"
              alt="GIF"
              width={60}
              height={40}
              className="h-auto w-[56px]"
            />
            <p className="mt-5 break-keep text-[14px] leading-relaxed text-gray-500">
              {t("footer.description")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:gap-20">
            {/* 바로가기 */}
            <div>
              <p className="text-[13px] font-semibold text-gray-900">
                {t("footer.shortcuts")}
              </p>
              <ul className="mt-4 space-y-3">
                {INTRO_NAV.map(({ labelKey, path }) => (
                  <li key={path}>
                    <Link
                      href={path}
                      className="text-[14px] text-gray-500 transition-colors hover:text-gray-900"
                    >
                      {t(`nav.${labelKey}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 문의 */}
            <div>
              <p className="text-[13px] font-semibold text-gray-900">
                {t("footer.contact")}
              </p>
              <ul className="mt-4 space-y-3 text-[14px] text-gray-500">
                <li>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="break-all transition-colors hover:text-gray-900"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </li>
                <li>
                  <a
                    href={VOID_GITHUB}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-gray-900"
                  >
                    <GithubIcon className="h-4 w-4" />
                    VOID-GSM
                  </a>
                </li>
                <li className="break-keep">{t("footer.school")}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 하단 */}
        <div className="mt-14 flex flex-col gap-2 border-t border-gray-200 pt-6 text-[13px] text-gray-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Team VOID. Gwangju Software Meister High School.</p>
          <p>
            Made by{" "}
            <Link
              href="/intro/void"
              className="font-semibold text-gray-600 transition-colors hover:text-gray-900"
            >
              Team VOID
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

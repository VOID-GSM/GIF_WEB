"use client";

import { useTranslations } from "next-intl";

// 결과 맨 아래, 5월부터 함께한 1·2학년 모든 팀에게 건네는 마무리 인사.
// 넓은 화면에서는 왼쪽에 제목, 오른쪽에 본문을 두고 좁으면 위아래로 쌓는다.
export default function ThanksNote() {
  const t = useTranslations("rank.thanks");

  return (
    <section className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white dark:border-gray-700">
      {/* 왼쪽 위에서 번지는 옅은 노란 빛 */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(242,214,90,0.35),transparent)] dark:bg-[radial-gradient(closest-side,rgba(194,166,74,0.18),transparent)]"
        aria-hidden
      />

      <div className="relative grid gap-6 px-6 py-8 @2xl:px-10 @2xl:py-10 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @3xl:gap-12">
        <div>
          <span
            className="block h-1 w-10 rounded-full bg-gradient-to-r from-yellow-500 to-orange-400"
            aria-hidden
          />
          <h2 className="mt-4 text-[22px] leading-snug font-bold tracking-[-0.6px] text-balance break-keep text-gray-900 @2xl:text-[26px]">
            {t("title")}
          </h2>
        </div>

        <div className="flex flex-col gap-4 text-[15px] leading-[1.85] break-keep text-gray-600">
          {/* 문단 안 줄바꿈(\n)을 그대로 살린다. */}
          <p className="whitespace-pre-line">{t("body1")}</p>
          <p className="whitespace-pre-line">{t("body2")}</p>
          <p className="font-semibold text-gray-900">{t("body3")}</p>
        </div>
      </div>
    </section>
  );
}

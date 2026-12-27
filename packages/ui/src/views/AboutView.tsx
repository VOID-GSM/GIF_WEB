"use client";

import { useTranslations } from "next-intl";

import Reveal from "../landing/Reveal";
import { STATS, SCHEDULE } from "../landing/data";
import { SectionHeading, highlight } from "../landing/styles";

const POINT_KEYS = [
  "freeTopic",
  "teamProject",
  "areaReview",
  "gradeAward",
] as const;

export default function AboutView() {
  const t = useTranslations("intro.about");
  return (
    <main className="mx-auto max-w-6xl px-6 pb-32 pt-32 sm:pt-40">
      {/* ===== 소개 ===== */}
      <Reveal>
        <SectionHeading as="h1" title={t.rich("title", { hl: highlight })} />
      </Reveal>
      <Reveal delay={120}>
        <div className="mt-10 grid gap-6 md:grid-cols-2 md:gap-12">
          <p className="break-keep text-[16px] leading-[1.8] text-gray-600 sm:text-[17px]">
            {t("intro1")}
          </p>
          <p className="break-keep text-[16px] leading-[1.8] text-gray-600 sm:text-[17px]">
            {t("intro2")}
          </p>
        </div>
      </Reveal>

      {/* 수치 요약 */}
      <Reveal delay={180}>
        <dl className="mt-16 grid grid-cols-2 overflow-hidden rounded-[24px] border border-gray-200 sm:grid-cols-4">
          {STATS.map((s, i) => (
            <div
              key={s.key}
              className={`flex flex-col-reverse gap-1 p-6 sm:p-8 ${
                i % 2 === 1 ? "border-l border-gray-200" : ""
              } ${i >= 2 ? "border-t border-gray-200 sm:border-t-0" : ""} ${
                i === 2 ? "sm:border-l" : ""
              }`}
            >
              <dt className="text-[14px] text-gray-500">
                {t(`stats.${s.key}`)}
              </dt>
              <dd className="text-[34px] font-bold tracking-[-0.03em] text-gray-900 sm:text-[40px]">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>

      {/* ===== 특징 ===== */}
      <section className="pt-28 sm:pt-36">
        <Reveal>
          <SectionHeading title={t.rich("pointsTitle", { hl: highlight })} />
        </Reveal>
        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {POINT_KEYS.map((key, i) => (
            <Reveal key={key} delay={i * 100}>
              <div className="border-t border-gray-900 pt-6 dark:border-white/25">
                <span className="text-[13px] font-semibold tabular-nums text-yellow-700">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em] text-gray-900">
                  {t(`points.${key}.title`)}
                </h3>
                <p className="mt-2 break-keep text-[15px] leading-relaxed text-gray-500">
                  {t(`points.${key}.desc`)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== 일정 ===== */}
      <section className="pt-28 sm:pt-36">
        <Reveal>
          <SectionHeading
            title={t.rich("scheduleTitle", { hl: highlight })}
            description={t("scheduleDesc")}
          />
        </Reveal>
        <Reveal delay={100}>
          <ol className="mt-12 border-t border-gray-200">
            {SCHEDULE.map((s) => (
              <li
                key={s.period}
                className="grid grid-cols-[96px_1fr] items-baseline gap-4 border-b border-gray-200 py-6 sm:grid-cols-[180px_1fr_auto] sm:gap-8"
              >
                <span className="text-[14px] font-medium tabular-nums text-gray-500 sm:text-[15px]">
                  {s.period}
                </span>
                <div>
                  <p className="text-[17px] font-semibold tracking-[-0.02em] text-gray-900 sm:text-[19px]">
                    {t(`schedule.${s.key}`)}
                  </p>
                  {s.focus && (
                    <p className="mt-1 break-keep text-[14px] text-gray-500 sm:hidden">
                      {t("focusNote")}
                    </p>
                  )}
                </div>
                {s.focus ? (
                  <span className="hidden items-center gap-2 text-[14px] text-gray-500 sm:inline-flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-yellow-600" />
                    {t("focusNote")}
                  </span>
                ) : (
                  <span className="hidden sm:block" />
                )}
              </li>
            ))}
          </ol>
        </Reveal>
      </section>
    </main>
  );
}

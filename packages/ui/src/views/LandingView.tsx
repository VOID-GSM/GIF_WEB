"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import Reveal from "../landing/Reveal";
import { FEATURES, STEPS } from "../landing/data";
import { BTN_PRIMARY, SectionHeading, highlight } from "../landing/styles";

interface LandingViewProps {
  /** "시작하기" 버튼 경로 — 로그아웃 상태면 로그인 페이지, 로그인 상태면 서비스 홈을 넘긴다 (기본 /signin) */
  signinHref?: string;
  /** 로그인 없이 볼 수 있는 공개 프로젝트 목록 경로 — 전달하면 둘러보기 진입점을 보여준다 */
  projectsHref?: string;
  /** 인기상 투표 경로 — 전달하면 투표 참여 진입점을 보여준다 */
  voteHref?: string;
}

const ArrowUpRight = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    className="h-6 w-6 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
  >
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

export default function LandingView({
  signinHref = "/signin",
  projectsHref,
  voteHref,
}: LandingViewProps) {
  const t = useTranslations("intro");
  const hasJoin = Boolean(projectsHref || voteHref);
  return (
    <main>
      {/* ===== Hero — 페스티벌 현장 사진을 화면 가득 깔고 로고를 가운데에 ===== */}
      <section className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 pb-24 pt-28 text-center">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src="/ideafestival.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          {/* 사진을 눌러 글자가 읽히게 하는 검정 그라데이션 */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80" />
        </div>

        <Reveal>
          {voteHref && (
            <Link
              href={voteHref}
              className="mb-10 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 py-2 pl-3 pr-4 text-[14px] font-medium text-[#ffffff] backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ffd43b] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ffd43b]" />
              </span>
              {t("landing.voteBadge")}
              <span aria-hidden>→</span>
            </Link>
          )}
        </Reveal>

        <Reveal delay={80}>
          <Image
            src="/logo.png"
            alt="GIF"
            width={300}
            height={200}
            priority
            className="mx-auto h-auto w-[180px] sm:w-[240px] md:w-[280px]"
          />
        </Reveal>

        <Reveal delay={160}>
          <p className="mt-8 max-w-xl break-keep text-[18px] font-semibold leading-relaxed text-[#ffffff] sm:text-[22px]">
            {t.rich("landing.hero", {
              br: () => <br className="hidden sm:block" />,
            })}
          </p>
        </Reveal>

        <Reveal delay={240}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={signinHref}
              className="inline-flex h-12 items-center rounded-full bg-[#ffd43b] px-7 text-[15px] font-bold text-[#1a1a1a] transition hover:bg-[#ffcd1a] active:scale-[0.98]"
            >
              {t("landing.start")}
            </Link>
            <Link
              href={projectsHref ?? "/intro/about"}
              className="inline-flex h-12 items-center rounded-full border border-white/30 bg-white/10 px-7 text-[15px] font-semibold text-[#ffffff] backdrop-blur-md transition hover:bg-white/20 active:scale-[0.98]"
            >
              {t(projectsHref ? "nav.projects" : "nav.about")}
            </Link>
          </div>
        </Reveal>

        {/* 스크롤 유도 — 마우스 휠 안의 점이 아래로 내려간다 */}
        <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 sm:block">
          <div className="flex h-10 w-6 items-start justify-center rounded-[14px] border-2 border-white/40 p-1.5">
            <span
              className="h-2 w-2 rounded-full bg-[#ffd43b]"
              style={{
                animation: "gif-scroll-wheel 1.6s ease-in-out infinite",
              }}
            />
          </div>
        </div>
        <style>{`
          @keyframes gif-scroll-wheel {
            0%   { opacity: 0; transform: translateY(0); }
            25%  { opacity: 1; }
            75%  { opacity: 1; transform: translateY(12px); }
            100% { opacity: 0; transform: translateY(12px); }
          }
          @media (prefers-reduced-motion: reduce) {
            [style*="gif-scroll-wheel"] { animation: none !important; }
          }
        `}</style>
      </section>

      {/* ===== Join — 비로그인·외부 방문객 참여 진입점 ===== */}
      {hasJoin && (
        <section className="mx-auto max-w-6xl px-6 pt-32 sm:pt-40">
          <Reveal>
            <SectionHeading
              title={t.rich("landing.joinTitle", { hl: highlight })}
              description={t("landing.joinDesc")}
            />
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {projectsHref && (
              <Reveal>
                <Link
                  href={projectsHref}
                  className="group flex h-full min-h-[260px] flex-col rounded-[28px] border border-gray-200 bg-white p-8 transition-colors hover:border-gray-400 sm:p-10"
                >
                  <div className="flex items-start justify-between gap-6">
                    <h3 className="break-keep text-[24px] font-bold leading-snug tracking-[-0.03em] text-gray-900 sm:text-[28px]">
                      {t("landing.explore.title")}
                    </h3>
                    <span className="shrink-0 text-gray-400 group-hover:text-gray-900">
                      <ArrowUpRight />
                    </span>
                  </div>
                  <p className="mt-3 max-w-md break-keep text-[16px] leading-relaxed text-gray-500">
                    {t("landing.explore.desc")}
                  </p>
                  <span className="mt-auto pt-10 text-[15px] font-semibold text-gray-900">
                    {t("landing.explore.cta")} →
                  </span>
                </Link>
              </Reveal>
            )}
            {voteHref && (
              <Reveal delay={100}>
                {/* 다크모드 전역 오버라이드를 피하려고 고정 색상(arbitrary value)을 쓴다 */}
                <Link
                  href={voteHref}
                  className="group flex h-full min-h-[260px] flex-col rounded-[28px] bg-[#ffd43b] p-8 text-[#1a1a1a] transition-colors hover:bg-[#ffcd1a] sm:p-10"
                >
                  <div className="flex items-start justify-between gap-6">
                    <h3 className="break-keep text-[24px] font-bold leading-snug tracking-[-0.03em] sm:text-[28px]">
                      {t("landing.vote.title")}
                    </h3>
                    <span className="shrink-0">
                      <ArrowUpRight />
                    </span>
                  </div>
                  <p className="mt-3 max-w-md break-keep text-[16px] leading-relaxed text-[#1a1a1a]/70">
                    {t("landing.vote.desc")}
                  </p>
                  <span className="mt-auto self-start pt-10">
                    <span className="inline-flex h-12 items-center rounded-full bg-[#1a1a1a] px-6 text-[15px] font-semibold text-[#ffffff] transition-transform group-hover:scale-[1.03]">
                      {t("landing.vote.cta")} →
                    </span>
                  </span>
                </Link>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* ===== Features ===== */}
      <section
        id="features"
        className="mx-auto max-w-6xl scroll-mt-16 px-6 pt-32 sm:pt-40"
      >
        <Reveal>
          <SectionHeading
            title={t.rich("landing.featuresTitle", { hl: highlight })}
            description={t("landing.featuresDesc")}
          />
        </Reveal>
        <Reveal delay={100}>
          <div className="mt-14 grid gap-px overflow-hidden rounded-[24px] border border-gray-200 bg-gray-200 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <div
                key={f.key}
                className="bg-white p-8 transition-colors hover:bg-gray-100"
              >
                <span className="text-[13px] font-semibold tabular-nums text-yellow-700">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-6 text-[18px] font-semibold tracking-[-0.02em] text-gray-900">
                  {t(`landing.features.${f.key}.title`)}
                </h3>
                <p className="mt-2 break-keep text-[15px] leading-relaxed text-gray-500">
                  {t(`landing.features.${f.key}.desc`)}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ===== Steps ===== */}
      <section className="mx-auto max-w-6xl px-6 pt-32 sm:pt-40">
        <Reveal>
          <SectionHeading
            title={t.rich("landing.stepsTitle", { hl: highlight })}
            description={t("landing.stepsDesc")}
          />
        </Reveal>
        <ol className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.step}>
              <Reveal delay={i * 100}>
                <div className="border-t border-gray-900 pt-6 dark:border-white/25">
                  <span className="text-[13px] font-semibold tabular-nums text-gray-400">
                    STEP {s.step}
                  </span>
                  <h3 className="mt-3 text-[20px] font-semibold tracking-[-0.02em] text-gray-900">
                    {t(`landing.steps.${s.key}.title`)}
                  </h3>
                  <p className="mt-2 break-keep text-[15px] leading-relaxed text-gray-500">
                    {t(`landing.steps.${s.key}.desc`)}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* ===== CTA ===== */}
      <section className="mx-auto max-w-6xl px-6 pb-24 pt-32 sm:pb-32 sm:pt-40">
        <Reveal>
          <div className="flex flex-col items-start gap-8 rounded-[28px] bg-gray-100 px-8 py-14 sm:px-14 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="break-keep text-[28px] font-bold leading-tight tracking-[-0.03em] text-gray-900 sm:text-[36px]">
                {t("landing.ctaTitle")}
              </h2>
              <p className="mt-3 break-keep text-[16px] text-gray-500">
                {t("landing.ctaDesc")}
              </p>
            </div>
            <Link href={signinHref} className={`${BTN_PRIMARY} shrink-0`}>
              {t("landing.start")}
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}

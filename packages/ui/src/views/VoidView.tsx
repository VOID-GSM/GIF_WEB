"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import Reveal from "../landing/Reveal";
import { MEMBERS, VOID_GITHUB, type MemberItem } from "../landing/data";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  GithubIcon,
  SectionHeading,
  highlight,
} from "../landing/styles";

const INTRO_KEYS = ["intro1", "intro2", "intro3"] as const;
const CONTACT_EMAIL = "teamvoid0107@gmail.com";

/** GitHub 프로필 URL 에서 아이디만 뽑는다. */
const githubLogin = (url: string) =>
  url.replace(/\/+$/, "").split("/").pop() ?? "";

/** GitHub 프로필 사진. 불러오지 못하면 이름 라벨로 대체한다. */
function MemberAvatar({
  member,
  login,
}: {
  member: MemberItem;
  login?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!login || failed) {
    return (
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[14px] font-semibold text-gray-700">
        {member.initial}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- 외부 GitHub 아바타라 next/image 원격 설정 없이 그대로 쓴다
    <img
      src={`https://github.com/${login}.png?size=112`}
      alt={`${member.name} GitHub`}
      width={56}
      height={56}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-14 w-14 shrink-0 rounded-full border border-gray-200 bg-gray-100 object-cover"
    />
  );
}

function MemberCard({ member }: { member: MemberItem }) {
  const t = useTranslations("intro.void");
  const login = member.github ? githubLogin(member.github) : undefined;

  const inner = (
    <>
      <MemberAvatar member={member} login={login} />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[17px] font-semibold tracking-[-0.02em] text-gray-900">
          {member.name}
        </h3>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[14px] text-gray-500">
          {login ? (
            <>
              <GithubIcon className="h-3.5 w-3.5 shrink-0" />@{login}
            </>
          ) : (
            t("noGithub")
          )}
        </p>
      </div>
      <span className="shrink-0 rounded-full border border-gray-200 px-2.5 py-1 text-[12px] font-medium text-gray-600">
        {member.role}
      </span>
    </>
  );

  const base =
    "group flex h-full items-center gap-4 rounded-[20px] border border-gray-200 bg-white p-5 transition-colors";

  if (member.github) {
    return (
      <a
        href={member.github}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${member.name} ${t("visitGithub")}`}
        className={`${base} hover:border-gray-400`}
      >
        {inner}
      </a>
    );
  }

  return <div className={base}>{inner}</div>;
}

export default function VoidView() {
  const t = useTranslations("intro.void");
  return (
    <main className="mx-auto max-w-6xl px-6 pb-32 pt-32 sm:pt-40">
      {/* ===== Hero ===== */}
      <Reveal>
        <div className="flex items-end gap-3 sm:gap-5">
          {/* 팀 로고 마크 — 투명 배경이라 다크모드에서는 색만 반전한다 */}
          <Image
            src="/void-logo-mark.png"
            alt=""
            width={268}
            height={320}
            priority
            className="h-[64px] w-auto shrink-0 sm:h-[118px] lg:h-[142px] dark:invert"
          />
          <h1 className="text-[76px] font-bold leading-[0.82] tracking-[-0.06em] text-gray-900 sm:text-[140px] lg:text-[168px]">
            VOID
          </h1>
        </div>
      </Reveal>
      <Reveal delay={120}>
        <p className="mt-10 max-w-3xl break-keep text-[22px] font-semibold leading-[1.5] tracking-[-0.02em] text-gray-900 sm:text-[30px]">
          {t.rich("hero", {
            br: () => <br className="hidden sm:block" />,
            hl: highlight,
          })}
        </p>
      </Reveal>

      {/* ===== Introduce ===== */}
      <section className="pt-28 sm:pt-36">
        <Reveal>
          <SectionHeading title="Who we are" />
        </Reveal>
        <div className="mt-12 grid gap-x-8 gap-y-10 md:grid-cols-3">
          {INTRO_KEYS.map((key, i) => (
            <Reveal key={key} delay={i * 100}>
              <div className="border-t border-gray-900 pt-6 dark:border-white/25">
                <span className="text-[13px] font-semibold tabular-nums text-yellow-700">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-3 break-keep text-[16px] leading-[1.75] text-gray-600">
                  {t(key)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== Members ===== */}
      <section className="pt-28 sm:pt-36">
        <Reveal>
          <SectionHeading
            title={t.rich("membersTitle", { hl: highlight })}
            description={t("membersDesc")}
          />
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MEMBERS.map((m, i) => (
            <Reveal key={m.name} delay={(i % 3) * 80}>
              <MemberCard member={m} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== Contact ===== */}
      <section className="pt-28 sm:pt-36">
        <Reveal>
          <div className="flex flex-col items-start gap-8 rounded-[28px] bg-gray-100 px-8 py-14 sm:px-14 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="break-keep text-[28px] font-bold leading-tight tracking-[-0.03em] text-gray-900 sm:text-[34px]">
                {t("contactTitle")}
              </h2>
              <p className="mt-3 break-keep text-[16px] text-gray-500">
                {t("contactDesc")}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={`mailto:${CONTACT_EMAIL}`} className={BTN_PRIMARY}>
                {CONTACT_EMAIL}
              </a>
              <a
                href={VOID_GITHUB}
                target="_blank"
                rel="noopener noreferrer"
                className={BTN_SECONDARY}
              >
                <GithubIcon className="h-4 w-4" />
                GitHub
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}

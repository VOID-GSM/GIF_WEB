"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { useAuthSession } from "@/entities/auth";
import { useGetUserRetrospectives } from "@/entities/retrospective";
import { ThynAvatar, useGetUserThynItems } from "@/entities/thyn";
import type { UserProfileResponse } from "@/entities/user";
import RetrospectiveCard from "@/widgets/retrospective/ui/RetrospectiveCard";

const TEAM_ROLES = ["LEADER", "MEMBER"];
const cardClassName =
  "flex flex-col gap-5 rounded-xl bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.15)]";

// 서버와 같이 http/https 주소만 링크로 연다 (javascript: 등 차단)
const isHttpUrl = (value: string) => {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
};

interface PublicProfileCardProps {
  profile: UserProfileResponse;
}

// 다른 사용자의 공개 프로필 — 마이페이지 카드와 같은 모양의 읽기 전용 버전
export default function PublicProfileCard({ profile }: PublicProfileCardProps) {
  const t = useTranslations("mypage");
  const tProfile = useTranslations("userProfile");
  const isExternal = profile.accountType === "EXTERNAL";
  // 회고록은 재학생 기능 — 외부 사용자는 쓰지 않고, 남의 회고록 조회도 막혀 있다(403).
  const { isExternal: isViewerExternal } = useAuthSession();
  const showRetrospectives = !isExternal && !isViewerExternal;

  const gradeClass =
    profile.grade && profile.classNo
      ? t("profile.gradeClass", {
          grade: profile.grade,
          classNo: profile.classNo,
        })
      : null;
  const subtitle = isExternal
    ? tProfile("external")
    : [profile.studentNumber, gradeClass].filter(Boolean).join(" · ");

  const roleLabel = (role: string) =>
    TEAM_ROLES.includes(role) ? t(`profile.role.${role}`) : role;

  return (
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
      <div className="flex w-full flex-col gap-6 xl:w-[360px] xl:shrink-0">
        <section className={cardClassName}>
          <div className="flex items-center gap-5">
            <div className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-full bg-gray-100">
              {profile.profileImageUrl ? (
                // 서버 업로드 이미지·GitHub 아바타 등 출처가 다양해 next/image 대신 img 를 쓴다
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.profileImageUrl}
                  alt={t("profile.imageAlt", { name: profile.name })}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-[28px] font-semibold text-gray-400">
                  {profile.name.slice(0, 1)}
                </span>
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="truncate text-[22px] font-semibold tracking-[-0.5px] text-gray-900">
                {profile.name}
              </h2>
              {subtitle && (
                <p className="text-[14px] text-gray-500">{subtitle}</p>
              )}
            </div>
          </div>

          {/* 외부 사용자는 팀에 속하지 않는다 */}
          {!isExternal && (
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-medium text-gray-400">
                {t("profile.teams")}
              </span>
              {profile.teams.length === 0 ? (
                <p className="text-[14px] text-gray-500">
                  {t("profile.noTeams")}
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {profile.teams.map((team) => (
                    <li key={team.projectId}>
                      <Link
                        href={`/projects/${team.projectId}`}
                        className="flex items-center justify-between gap-3 rounded-lg bg-gray-100 px-4 py-3 transition-colors hover:bg-gray-200"
                      >
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-[14px] font-medium text-gray-800">
                            {team.teamName}
                          </span>
                          <span className="truncate text-[12px] text-gray-500">
                            {team.projectName}
                          </span>
                        </div>
                        <span className="shrink-0 text-[12px] font-medium text-gray-600">
                          {[roleLabel(team.role), team.part]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        {!isExternal && (
          <section className={cardClassName}>
            <h3 className="text-[16px] font-semibold text-gray-900">
              {t("detail.title")}
            </h3>
            <dl className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <dt className="text-[13px] font-medium text-gray-400">
                  {t("detail.major")}
                </dt>
                <dd className="text-[14px] text-gray-800">
                  {profile.major || "-"}
                </dd>
              </div>
              <div className="flex flex-col gap-2">
                <dt className="text-[13px] font-medium text-gray-400">
                  {t("detail.techStacks")}
                </dt>
                <dd>
                  {profile.techStacks.length === 0 ? (
                    <span className="text-[14px] text-gray-800">-</span>
                  ) : (
                    <ul className="flex flex-wrap gap-2">
                      {profile.techStacks.map((stack) => (
                        <li
                          key={stack}
                          className="rounded-full bg-gray-100 px-3 py-1 text-[12px] font-medium text-gray-700"
                        >
                          {stack}
                        </li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
            </dl>
          </section>
        )}

        <ThynCard userId={profile.id} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <section className={cardClassName}>
          <h3 className="text-[16px] font-semibold text-gray-900">
            {t("links.title")}
          </h3>
          {profile.links.length === 0 ? (
            <p className="text-[14px] text-gray-500">{tProfile("noLinks")}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {profile.links.map((link) => (
                <li
                  key={link.id}
                  className="rounded-lg border border-gray-100 px-4 py-3"
                >
                  {isHttpUrl(link.url) ? (
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-0 flex-col hover:underline"
                    >
                      <span className="truncate text-[14px] font-medium text-gray-800">
                        {link.title || link.url}
                      </span>
                      {link.title && (
                        <span className="truncate text-[12px] text-gray-400">
                          {link.url}
                        </span>
                      )}
                    </a>
                  ) : (
                    <span className="truncate text-[14px] text-gray-800">
                      {link.title || link.url}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {showRetrospectives && <RetrospectiveSection userId={profile.id} />}
      </div>
    </div>
  );
}

// 장착한 띤 — 마이페이지 띤 꾸미기 탭과 같은 무대
function ThynCard({ userId }: { userId: number }) {
  const t = useTranslations("userProfile");
  const { items, isLoading, isError } = useGetUserThynItems(userId);

  return (
    <section className={cardClassName}>
      <h3 className="text-[16px] font-semibold text-gray-900">{t("thyn")}</h3>
      {isLoading ? (
        <p className="text-[14px] text-gray-500">{t("loading")}</p>
      ) : isError ? (
        <p className="text-[14px] text-red-500">{t("thynError")}</p>
      ) : (
        <div className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-yellow-50 to-yellow-100 px-8 pt-6 pb-5 dark:from-yellow-950/40 dark:to-yellow-900/30">
          <ThynAvatar items={items} width={128} fitHeadroom className="z-10" />
          {/* 바닥 그림자 */}
          <div className="-mt-3 h-4 w-24 rounded-[50%] bg-yellow-300/50 blur-[2px]" />
        </div>
      )}
    </section>
  );
}

// 공개 회고록 — 최신순
function RetrospectiveSection({ userId }: { userId: number }) {
  const t = useTranslations("userProfile");
  const { data, isLoading, isError } = useGetUserRetrospectives(userId);

  return (
    <section className={cardClassName}>
      <h3 className="text-[16px] font-semibold text-gray-900">
        {t("retrospectives")}
      </h3>
      {isLoading ? (
        <p className="text-[14px] text-gray-500">{t("loading")}</p>
      ) : isError ? (
        <p className="text-[14px] text-red-500">{t("retrospectiveError")}</p>
      ) : data.length === 0 ? (
        <p className="text-[14px] text-gray-500">{t("noRetrospectives")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {data.map((retrospective, index) => (
            <RetrospectiveCard
              key={retrospective.id}
              retrospective={retrospective}
              animationDelayMs={index * 40}
              linkAuthor={false}
            />
          ))}
        </div>
      )}
    </section>
  );
}

import Link from "next/link";
import { useTranslations } from "next-intl";

import type { UserProfileResponse } from "@/entities/user";

const TEAM_ROLES = ["LEADER", "MEMBER"];

const cardClassName =
  "flex flex-col gap-5 rounded-xl bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.15)]";

interface PublicProfileCardProps {
  profile: UserProfileResponse;
}

// 다른 사용자 프로필의 기본 정보 + 소속 팀 (읽기 전용)
export default function PublicProfileCard({ profile }: PublicProfileCardProps) {
  const t = useTranslations("mypage.profile");
  const tp = useTranslations("userProfile");
  const isExternal = profile.accountType === "EXTERNAL";

  const gradeClass =
    profile.grade && profile.classNo
      ? t("gradeClass", { grade: profile.grade, classNo: profile.classNo })
      : null;
  const subtitle = isExternal
    ? tp("external")
    : [profile.studentNumber, gradeClass].filter(Boolean).join(" · ");

  const roleLabel = (role: string) =>
    TEAM_ROLES.includes(role) ? t(`role.${role}`) : role;

  return (
    <section className={cardClassName}>
      <div className="flex items-center gap-5">
        <div className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-full bg-gray-100">
          {profile.profileImageUrl ? (
            // 서버 업로드 이미지·GitHub 아바타 등 출처가 다양해 next/image 대신 img 를 쓴다
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.profileImageUrl}
              alt={t("imageAlt", { name: profile.name })}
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
          {subtitle && <p className="text-[14px] text-gray-500">{subtitle}</p>}
        </div>
      </div>

      {/* 외부 사용자는 팀에 속하지 않는다 */}
      {!isExternal && (
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-gray-400">
            {t("teams")}
          </span>
          {profile.teams.length === 0 ? (
            <p className="text-[14px] text-gray-500">{t("noTeams")}</p>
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
  );
}

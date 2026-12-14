import { useTranslations } from "next-intl";

import type { UserProfileResponse } from "@/entities/user";

const cardClassName =
  "flex flex-col gap-4 rounded-xl bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.15)]";

interface PublicProfileDetailProps {
  profile: UserProfileResponse;
}

// 다른 사용자 프로필의 전공·기술 스택과 개인 링크 (읽기 전용)
export default function PublicProfileDetail({
  profile,
}: PublicProfileDetailProps) {
  const t = useTranslations("userProfile");
  const tDetail = useTranslations("mypage.detail");
  const tLinks = useTranslations("mypage.links");
  // 전공·기술 스택은 재학생 팀 활동용 정보라 외부 사용자에게는 없다
  const isExternal = profile.accountType === "EXTERNAL";

  return (
    <div className="flex flex-col gap-6">
      {!isExternal && (
        <section className={cardClassName}>
          <h3 className="text-[16px] font-semibold text-gray-900">
            {tDetail("title")}
          </h3>
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-gray-400">
              {tDetail("major")}
            </span>
            <p className="text-[14px] text-gray-800">
              {profile.major || t("empty")}
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-gray-400">
              {tDetail("techStacks")}
            </span>
            {profile.techStacks.length === 0 ? (
              <p className="text-[14px] text-gray-800">{t("empty")}</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {profile.techStacks.map((stack) => (
                  <li
                    key={stack}
                    className="rounded-full bg-yellow-50 px-3 py-1 text-[13px] font-medium text-gray-800"
                  >
                    {stack}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <section className={cardClassName}>
        <h3 className="text-[16px] font-semibold text-gray-900">
          {tLinks("title")}
        </h3>
        {profile.links.length === 0 ? (
          <p className="text-[14px] text-gray-500">{t("noLinks")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {profile.links.map((link) => (
              <li key={link.id}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 flex-col rounded-lg border border-gray-100 px-4 py-3 transition-colors hover:bg-gray-100"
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
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

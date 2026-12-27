"use client";

import { useTranslations } from "next-intl";

import { useAuthSession } from "@/entities/auth";
import { useGetMypage } from "@/entities/mypage";
import ActivityTabs from "@/widgets/mypage/ui/ActivityTabs";
import LinkManager from "@/widgets/mypage/ui/LinkManager";
import ProfileCard from "@/widgets/mypage/ui/ProfileCard";
import ProfileDetailForm from "@/widgets/mypage/ui/ProfileDetailForm";

export default function MypageView() {
  const t = useTranslations("mypage");
  const { data: profile, isLoading, isError } = useGetMypage();
  // 외부 사용자에게는 팀·전공·기술 스택·회고록 등 재학생 전용 정보를 보여주지 않는다
  const { isExternal } = useAuthSession();

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh w-full flex-col bg-background px-6 py-8 lg:px-[93px]">
      <h1 className="mb-6 text-[26px] font-semibold leading-[1.2] tracking-[-0.6px] text-black">
        {t("title")}
      </h1>

      {isLoading ? (
        <p className="text-[14px] text-gray-500">{t("loading")}</p>
      ) : isError || !profile ? (
        <p className="text-[14px] text-red-500">{t("loadError")}</p>
      ) : (
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
          <div className="flex w-full flex-col gap-6 xl:w-[360px] xl:shrink-0">
            <ProfileCard profile={profile} isExternal={isExternal} />
            {/* 전공·기술 스택은 재학생 팀 활동용 정보라 외부 사용자에게는 뺀다 */}
            {!isExternal && <ProfileDetailForm profile={profile} />}
            <LinkManager links={profile.links} />
          </div>
          <div className="min-w-0 flex-1">
            <ActivityTabs isExternal={isExternal} />
          </div>
        </div>
      )}
    </div>
  );
}

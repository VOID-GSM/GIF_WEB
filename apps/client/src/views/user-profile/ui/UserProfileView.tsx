"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { useRouter } from "next/navigation";

import {
  isProfileNotFoundError,
  useGetCurrentUser,
  useGetUserProfile,
} from "@/entities/user";
import PublicProfileCard from "@/widgets/user-profile/ui/PublicProfileCard";
import PublicProfileDetail from "@/widgets/user-profile/ui/PublicProfileDetail";

interface UserProfileViewProps {
  userId: number;
}

export default function UserProfileView({ userId }: UserProfileViewProps) {
  const t = useTranslations("userProfile");
  const router = useRouter();
  const { data: me } = useGetCurrentUser();
  const isMe = me?.id === userId;
  const { data: profile, isLoading, error } = useGetUserProfile(userId);

  // 내 프로필은 수정할 수 있는 마이페이지로 보낸다
  useEffect(() => {
    if (isMe) router.replace("/mypage");
  }, [isMe, router]);

  const renderContent = () => {
    if (isMe || isLoading) {
      return <p className="text-[14px] text-gray-500">{t("loading")}</p>;
    }
    if (isProfileNotFoundError(error) || !Number.isInteger(userId)) {
      return <p className="text-[14px] text-gray-500">{t("notFound")}</p>;
    }
    if (error || !profile) {
      return <p className="text-[14px] text-red-500">{t("loadError")}</p>;
    }
    return (
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="w-full xl:w-[360px] xl:shrink-0">
          <PublicProfileCard profile={profile} />
        </div>
        <div className="min-w-0 flex-1">
          <PublicProfileDetail profile={profile} />
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-background px-6 py-8 pt-20 md:pt-8 lg:px-[93px]">
      <h1 className="mb-6 text-[26px] font-semibold leading-[1.2] tracking-[-0.6px] text-black">
        {t("title")}
      </h1>
      {renderContent()}
    </div>
  );
}

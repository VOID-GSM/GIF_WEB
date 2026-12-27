"use client";

import { isAxiosError } from "axios";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { useRouter } from "next/navigation";

import { useGetCurrentUser, useGetUserProfile } from "@/entities/user";
import { PublicProfileCard } from "@/widgets/user-profile";

interface UserProfileViewProps {
  userId: number;
}

export default function UserProfileView({ userId }: UserProfileViewProps) {
  const t = useTranslations("userProfile");
  const router = useRouter();
  const { data: me } = useGetCurrentUser();
  // 내 프로필이면 편집할 수 있는 마이페이지로 보낸다
  const isMe = me?.id === userId;
  const { data: profile, isPending, error } = useGetUserProfile(userId, {
    enabled: !isMe,
  });

  useEffect(() => {
    if (isMe) router.replace("/mypage");
  }, [isMe, router]);

  const isNotFound =
    !Number.isInteger(userId) ||
    userId <= 0 ||
    (isAxiosError(error) && error.response?.status === 404);

  const renderBody = () => {
    if (isNotFound) {
      return <p className="text-[14px] text-gray-500">{t("notFound")}</p>;
    }
    if (error) {
      return <p className="text-[14px] text-red-500">{t("loadError")}</p>;
    }
    if (isMe || isPending || !profile) {
      return <p className="text-[14px] text-gray-500">{t("loading")}</p>;
    }
    return <PublicProfileCard profile={profile} />;
  };

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh w-full flex-col bg-background px-6 py-8 lg:px-[93px]">
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-4 flex w-fit cursor-pointer items-center gap-2 text-lg font-semibold text-gray-700 transition-colors hover:text-gray-900"
      >
        {t("back")}
      </button>
      <h1 className="mb-6 text-[26px] font-semibold leading-[1.2] tracking-[-0.6px] text-black">
        {t("title")}
      </h1>
      {renderBody()}
    </div>
  );
}

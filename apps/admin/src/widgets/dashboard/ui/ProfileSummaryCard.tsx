"use client";

import { useRouter } from "next/navigation";
import { logout } from "@repo/lib";
import { Logout } from "@repo/ui";
import { useGetMyInfo } from "@/entities/mypage";
import { PRIVILEGED_ADMIN_EMAIL } from "@/shared/constants";

export default function ProfileSummaryCard() {
  const router = useRouter();
  const { data, isLoading, isError } = useGetMyInfo();
  const isPrivilegedAdmin = data?.email === PRIVILEGED_ADMIN_EMAIL;

  const handleLogout = async () => {
    // 푸시 구독 해제 → refresh token 폐기 → client 와 공유하는 인증 쿠키(역할 포함) 삭제
    await logout();
    router.replace("/signin");
    router.refresh();
  };

  return (
    <section className="w-full rounded-xl bg-white p-6 shadow-[0_2px_6px_rgba(0,0,0,0.15)]">
      <span className="text-[13px] font-medium text-gray-400">내 프로필</span>

      {isLoading ? (
        <p className="mt-4 text-[14px] text-gray-500">불러오는 중...</p>
      ) : isError ? (
        <p className="mt-4 text-[14px] text-red-500">
          프로필 정보를 불러오지 못했습니다.
        </p>
      ) : (
        <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.5px] text-gray-900">
          {data?.name ?? "-"}
          <span className="ml-1 text-[14px] font-medium text-gray-400">
            {isPrivilegedAdmin ? "관리자" : "선생님"}
          </span>
        </h2>
      )}

      <button
        type="button"
        onClick={handleLogout}
        className="mt-5 flex h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-gray-100 text-[13px] font-medium text-gray-600 transition-colors hover:bg-gray-200 hover:text-gray-700"
      >
        <Logout className="h-[13px] w-[16px]" aria-hidden="true" />
        로그아웃
      </button>
    </section>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { logout } from "@repo/lib";
import { Logout } from "@repo/ui";
import { useGetMyInfo } from "@/entities/mypage";
import { PRIVILEGED_ADMIN_EMAIL } from "@/shared/constants";

const ADMIN_ROLE_LABEL: Record<string, string> = {
  GENERAL_TEACHER: "보통 교과",
  MAJOR_TEACHER: "전공 교과",
  MASTER: "아이디어 페스티벌 담당",
};

export default function ProfileSummaryCard() {
  const router = useRouter();
  const { data, isLoading, isError } = useGetMyInfo();
  const isPrivilegedAdmin = data?.email === PRIVILEGED_ADMIN_EMAIL;

  // 교과 역할과 학년부 부장 여부를 칩으로 함께 표시한다. (예: [전공 교과] [학년부 부장])
  const roles = [
    data?.adminRole
      ? (ADMIN_ROLE_LABEL[data.adminRole] ?? data.adminRole)
      : null,
    data?.gradeHead ? "학년부 부장" : null,
  ].filter((role): role is string => Boolean(role));

  const handleLogout = async () => {
    // 푸시 구독을 해제한 뒤 client 와 공유하는 인증 쿠키(역할 포함)를 모두 지운다.
    await logout();
    router.replace("/signin");
    router.refresh();
  };

  const name = data?.name ?? "";

  return (
    <section className="flex w-full items-center gap-3 rounded-[16px] border border-gray-200 bg-white p-4">
      {isLoading ? (
        <div className="flex flex-1 items-center gap-3" aria-busy="true">
          <div className="h-11 w-11 animate-pulse rounded-full bg-gray-100" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
      ) : isError ? (
        <p className="flex-1 text-[14px] text-red-500">
          프로필 정보를 불러오지 못했습니다.
        </p>
      ) : (
        <>
          <div
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[16px] font-semibold text-gray-700"
          >
            {name.charAt(0) || "?"}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 className="truncate text-[16px] font-semibold tracking-[-0.4px] text-gray-900">
              {name || "-"}
              <span className="ml-1 text-[13px] font-medium text-gray-400">
                {isPrivilegedAdmin ? "관리자" : "선생님"}
              </span>
            </h2>
            <p className="truncate text-[13px] text-gray-500">
              {roles.length > 0 ? roles.join(" · ") : "역할 미배정"}
            </p>
          </div>
        </>
      )}

      <button
        type="button"
        onClick={handleLogout}
        aria-label="로그아웃"
        title="로그아웃"
        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
      >
        <Logout className="h-[14px] w-[16px]" aria-hidden="true" />
      </button>
    </section>
  );
}

"use client";

import { useEffect, type ReactNode } from "react";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useGetMyInfo } from "@/entities/mypage";

// 인증 쿠키를 client 와 공유하므로 토큰이 있다고 관리자라는 보장이 없다.
// (학생·외부 사용자가 client 에 로그인한 상태로 admin 주소에 오면 토큰이 있다)
const NOT_ADMIN_MESSAGE = "선생님 계정만 관리자 페이지를 이용할 수 있습니다.";

interface AdminRoleGuardProps {
  children: ReactNode;
  // true 면 관리자 가입(adminRole)까지 마친 계정만 들어올 수 있다.
  requireSignedUp?: boolean;
}

export default function AdminRoleGuard({
  children,
  requireSignedUp = false,
}: AdminRoleGuardProps) {
  const router = useRouter();
  const { data, isLoading, isError } = useGetMyInfo();

  const isAdmin = data?.role === "ADMIN";
  const needsSignup = isAdmin && requireSignedUp && !data?.adminRole;

  useEffect(() => {
    if (!data) return;
    if (!isAdmin) {
      toast.error(NOT_ADMIN_MESSAGE);
      router.replace("/signin");
      return;
    }
    if (needsSignup) router.replace("/signup");
  }, [data, isAdmin, needsSignup, router]);

  if (isLoading || (data && (!isAdmin || needsSignup))) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-sm text-gray-600">불러오는 중...</p>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-sm text-red-500">
          계정 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      </main>
    );
  }

  return <>{children}</>;
}

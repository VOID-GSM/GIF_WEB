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
}

export default function AdminRoleGuard({ children }: AdminRoleGuardProps) {
  const router = useRouter();
  const { data, isLoading, isError } = useGetMyInfo();

  const isAdmin = data?.role === "ADMIN";

  useEffect(() => {
    if (!data) return;
    if (!isAdmin) {
      toast.error(NOT_ADMIN_MESSAGE);
      router.replace("/signin");
    }
  }, [data, isAdmin, router]);

  if (isLoading || (data && !isAdmin)) {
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

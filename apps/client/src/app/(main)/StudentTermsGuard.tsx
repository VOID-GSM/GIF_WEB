"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { useGetMe } from "@/entities/auth";
import { buildStudentTermsPath } from "@/shared/utils";

// 약관에 동의하지 않은 재학생이 로그인 콜백을 거치지 않고(다른 탭·북마크 등) 들어와도 약관 화면으로 보낸다.
// 서버가 동의 여부를 계산하므로 termsAgreed 가 false 일 때만 이동한다(필드가 없는 배포 전 서버는 통과).
export default function StudentTermsGuard({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: me } = useGetMe({ enabled });
  const mustAgree = enabled && me?.termsAgreed === false;

  useEffect(() => {
    if (!mustAgree) return;
    const query = searchParams.toString();
    router.replace(buildStudentTermsPath(query ? `${pathname}?${query}` : pathname));
  }, [mustAgree, pathname, searchParams, router]);

  return null;
}

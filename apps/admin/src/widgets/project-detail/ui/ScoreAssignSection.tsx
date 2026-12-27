"use client";

import Link from "next/link";

import { useGetMyInfo } from "@/entities/mypage";
import { PRIVILEGED_ADMIN_EMAIL } from "@/shared/constants";

// 관리자 프로젝트 상세 커버의 버튼 — 심사가 학년별 1·2·3등 순위 선정으로 바뀌어(#285)
// 영역·항목별 채점 버튼 대신 순위 선정 화면으로 가는 버튼 하나만 둔다.
export default function ScoreAssignSection() {
  const { data: myInfo } = useGetMyInfo();

  // 역할 정보가 아직 없거나, 단순 관리 계정(void 관리자)이면 버튼을 렌더하지 않는다.
  if (!myInfo?.adminRole || myInfo.email === PRIVILEGED_ADMIN_EMAIL) return null;

  return (
    <Link
      href="/score"
      className="flex h-9 items-center rounded-full bg-yellow-600 px-4 text-[13px] font-bold text-gray-900 transition-opacity hover:opacity-90"
    >
      순위 선정하러 가기
    </Link>
  );
}

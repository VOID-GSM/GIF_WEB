"use client";

import { useTranslations } from "next-intl";

// 프로필 이름 옆에 붙는 학생회 표시 (GIF_SERVER#321의 studentCouncil)
export default function StudentCouncilBadge() {
  const t = useTranslations("user");

  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-yellow-600 bg-yellow-50 px-2 py-0.5 text-[12px] font-medium tracking-normal text-yellow-800">
      {t("studentCouncil")}
    </span>
  );
}

"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { useGetMe } from "@/entities/auth";
import {
  STUDENT_TERMS,
  TermsAgreement,
  usePostTermsAgreement,
} from "@/entities/signup";
import { SEARCH_PARAM_KEYS } from "@/shared/constants";
import { sanitizeReturnPath } from "@/shared/utils";

// 재학생 첫 로그인 약관 동의 — 동의를 서버에 기록한 뒤 원래 보던 페이지로 돌아간다.
export default function StudentTermsView() {
  const t = useTranslations("auth.signup");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate, isPending } = usePostTermsAgreement();
  const [agreed, setAgreed] = useState(false);

  const returnTo = sanitizeReturnPath(
    searchParams.get(SEARCH_PARAM_KEYS.REDIRECT),
  );

  const { data: me, isLoading: isMeLoading } = useGetMe();
  // 필드가 없으면(약관 API 배포 전 서버) 이 화면에 갇히지 않도록 동의한 것으로 본다.
  const alreadyAgreed = !!me && me.termsAgreed !== false;

  useEffect(() => {
    if (alreadyAgreed) router.replace(returnTo ?? "/");
  }, [alreadyAgreed, returnTo, router]);

  const handleSubmit = () => {
    if (!agreed) return;
    mutate(
      { agreedTerms: true },
      {
        onSuccess: () => router.replace(returnTo ?? "/"),
        onError: () => toast.error(t("error")),
      },
    );
  };

  if (isMeLoading || alreadyAgreed) return null;

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4 md:p-0">
      <div className="bg-white rounded-[20px] shadow-new px-[30px] py-[30px] w-full max-w-[560px] flex flex-col gap-[30px] items-center">
        <Image
          src="/gif-logo.png"
          alt="GIF"
          width={83}
          height={55}
          className="object-contain"
        />

        <div className="flex flex-col gap-5 w-full">
          <TermsAgreement
            terms={STUDENT_TERMS}
            onRequiredAgreedChange={setAgreed}
          />

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!agreed || isPending}
            className={`w-full h-7 rounded text-[12px] text-white transition-colors ${
              agreed && !isPending
                ? "bg-[#ffee30] cursor-pointer"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {t("complete")}
          </button>
        </div>
      </div>
    </main>
  );
}

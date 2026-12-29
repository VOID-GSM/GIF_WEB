"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";

import { useGetMe } from "@/entities/auth";
import {
  EXTERNAL_PROFILE_ERROR_CODES,
  EXTERNAL_TERMS,
  formatPhoneNumber,
  normalizePhoneNumber,
  TermsAgreement,
  toNationalPhoneNumber,
  usePostExternalProfile,
} from "@/entities/signup";
import { PUBLIC_HOME_PATH, SEARCH_PARAM_KEYS } from "@/shared/constants";
import { sanitizeReturnPath } from "@/shared/utils";

const NAME_MAX_LENGTH = 20;

const getErrorCode = (error: unknown) =>
  (error as { response?: { data?: { code?: string } } })?.response?.data?.code;

export default function ExternalSignupView() {
  const t = useTranslations("auth.externalSignup");
  const router = useRouter();
  const searchParams = useSearchParams();
  const nameId = useId();
  const phoneId = useId();
  // 로그인 전에 보던 페이지 — 가입을 마치면 이곳으로 돌아간다.
  const returnTo =
    sanitizeReturnPath(searchParams.get(SEARCH_PARAM_KEYS.REDIRECT)) ??
    PUBLIC_HOME_PATH;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isPhoneTouched, setIsPhoneTouched] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [over14, setOver14] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);

  const { mutate, isPending } = usePostExternalProfile();

  // 가입 화면은 이름·전화번호를 입력하지 않은 외부 사용자에게만 보인다.
  // profileCompleted 가 없으면(프로필 API 배포 전 서버) 완료로 본다.
  const { data: me, isLoading: isMeLoading } = useGetMe();
  const shouldLeave =
    !!me &&
    (me.accountType !== "EXTERNAL" || me.profileCompleted !== false);

  useEffect(() => {
    if (!me || !shouldLeave) return;
    router.replace(me.accountType === "EXTERNAL" ? returnTo : "/");
  }, [me, shouldLeave, returnTo, router]);

  const trimmedName = name.trim();
  const nationalPhone = toNationalPhoneNumber(phone);
  const isPhoneValid = nationalPhone !== null;
  const showPhoneFormatError = isPhoneTouched && phone !== "" && !isPhoneValid;
  const canSubmit =
    trimmedName.length > 0 &&
    isPhoneValid &&
    over14 &&
    termsAgreed &&
    !isPending;

  const handlePhoneChange = (value: string) => {
    setPhone(normalizePhoneNumber(value));
    setPhoneError(null);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || !nationalPhone) return;

    mutate(
      {
        name: trimmedName,
        // 국가번호(+82·+81)는 국내 형식으로 바꿔 보낸다.
        phone: nationalPhone,
        agreedTerms: true,
        over14: true,
      },
      {
        onSuccess: () => {
          toast.success(t("success"));
          router.replace(returnTo);
        },
        onError: (error) => {
          switch (getErrorCode(error)) {
            case EXTERNAL_PROFILE_ERROR_CODES.PHONE_ALREADY_REGISTERED:
              setPhoneError(t("errors.phoneAlreadyRegistered"));
              return;
            case EXTERNAL_PROFILE_ERROR_CODES.INVALID_PHONE:
              setPhoneError(t("errors.invalidPhone"));
              return;
            case EXTERNAL_PROFILE_ERROR_CODES.INVALID_NAME:
              toast.error(t("errors.invalidName"));
              return;
            case EXTERNAL_PROFILE_ERROR_CODES.PROFILE_ALREADY_COMPLETED:
              // 다른 탭 등에서 이미 입력했으면 그대로 진행한다.
              router.replace(returnTo);
              return;
            case EXTERNAL_PROFILE_ERROR_CODES.PROFILE_COLLECTION_CLOSED:
              toast.error(t("errors.collectionClosed"));
              return;
            case EXTERNAL_PROFILE_ERROR_CODES.EXTERNAL_PROFILE_UNAVAILABLE:
              toast.error(t("errors.unavailable"));
              return;
            default:
              toast.error(t("errors.default"));
          }
        },
      },
    );
  };

  // 로딩 중이거나 떠나야 하는 사용자는 폼을 그리지 않는다(폼 깜빡임 방지).
  if (isMeLoading || shouldLeave) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-sm text-gray-600">{t("loading")}</p>
      </main>
    );
  }

  const phoneMessage =
    phoneError ?? (showPhoneFormatError ? t("errors.invalidPhone") : null);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4 md:p-0">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[20px] shadow-new px-[30px] py-[30px] w-full max-w-[560px] flex flex-col gap-[24px] items-center"
      >
        <Image
          src="/gif-logo.png"
          alt="GIF"
          width={83}
          height={55}
          className="object-contain"
        />

        <div className="flex flex-col gap-1 text-center">
          <h1 className="text-base font-semibold text-black">{t("title")}</h1>
          <p className="text-[12px] text-gray-600">{t("description")}</p>
        </div>

        <div className="flex flex-col gap-4 w-full">
          <div className="flex flex-col gap-1">
            <label htmlFor={nameId} className="text-[12px] font-medium text-black">
              {t("name")}
            </label>
            <input
              id={nameId}
              type="text"
              autoComplete="name"
              value={name}
              maxLength={NAME_MAX_LENGTH}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("namePlaceholder")}
              className="h-8 rounded border border-gray-300 px-2 text-[12px] text-black outline-none focus:border-yellow-600"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={phoneId} className="text-[12px] font-medium text-black">
              {t("phone")}
            </label>
            <input
              id={phoneId}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={formatPhoneNumber(phone)}
              onChange={(e) => handlePhoneChange(e.target.value)}
              onBlur={() => setIsPhoneTouched(true)}
              placeholder={t("phonePlaceholder")}
              aria-invalid={!!phoneMessage}
              aria-describedby={phoneMessage ? `${phoneId}-error` : undefined}
              className={`h-8 rounded border px-2 text-[12px] text-black outline-none ${
                phoneMessage
                  ? "border-red-500"
                  : "border-gray-300 focus:border-yellow-600"
              }`}
            />
            {phoneMessage && (
              <p id={`${phoneId}-error`} className="text-[11px] text-red-500">
                {phoneMessage}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={over14}
              onChange={(e) => setOver14(e.target.checked)}
              className="w-[14px] h-[14px] accent-[#ffee30]"
            />
            <span className="text-[12px] text-black">{t("over14")}</span>
          </label>

          <div className="h-px w-full bg-gray-200" />

          <TermsAgreement
            terms={EXTERNAL_TERMS}
            onRequiredAgreedChange={setTermsAgreed}
          />

          <button
            type="submit"
            disabled={!canSubmit}
            className={`w-full h-7 rounded text-[12px] text-white transition-colors ${
              canSubmit
                ? "bg-[#ffee30] cursor-pointer"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {isPending ? t("submitting") : t("submit")}
          </button>
        </div>
      </form>
    </main>
  );
}

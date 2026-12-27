"use client";

import { useState, type FormEvent } from "react";

import { discardIssuedSession } from "@repo/lib";
import { useRouter } from "next/navigation";

import {
  getTeacherCodeErrorMessage,
  saveAdminSession,
  usePostTeacherCodeSignIn,
} from "@/entities/auth";

const NAME_MAX_LENGTH = 20;

const EyeIcon = ({ crossed }: { crossed: boolean }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {crossed && <line x1="3" y1="3" x2="21" y2="21" />}
  </svg>
);

const inputClassName = (filled: boolean) =>
  `w-full h-7 px-[10px] rounded bg-white text-[12px] border outline-none transition-colors placeholder:text-gray-500 ${
    filled ? "border-black text-black" : "border-gray-500 text-gray-500"
  }`;

// DataGSM 대신 선생님 공통 인증번호와 이름으로 로그인한다.
export default function TeacherCodeSigninForm() {
  const router = useRouter();
  const { mutateAsync: signIn, isPending } = usePostTeacherCodeSignIn();

  const [isOpen, setIsOpen] = useState(false);
  const [code, setCode] = useState("");
  const [isCodeVisible, setIsCodeVisible] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const trimmedCode = code.trim();
  // 서버도 앞뒤 공백을 지우고 연속 공백을 하나로 합친다.
  const normalizedName = name.trim().replace(/\s+/g, " ");
  const canSubmit = trimmedCode !== "" && normalizedName !== "" && !isPending;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError(null);

    try {
      const { data } = await signIn({ code: trimmedCode, name: normalizedName });
      // 로그인 응답이 아니면(엔드포인트가 아직 배포되지 않은 서버 등) 역할 안내 대신 일반 오류로 보여준다.
      if (!data?.accessToken || !data.role) {
        setError("로그인 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
        return;
      }
      // 서버는 이 API 로 선생님 계정(ADMIN)만 돌려준다. 그래도 다른 역할이면 토큰을 저장하지 않고
      // 방금 심어진 refresh token 도 폐기한다(콜백과 같은 처리).
      if (data.role !== "ADMIN") {
        await discardIssuedSession();
        setError("선생님 계정만 관리자 페이지에 로그인할 수 있습니다.");
        return;
      }
      saveAdminSession(data.accessToken);
      // 첫 로그인이어도 서버가 기본 역할을 주므로 가입 절차 없이 바로 메인으로 보낸다.
      router.replace("/");
    } catch (err) {
      setError(getTeacherCodeErrorMessage(err));
    }
  };

  if (!isOpen) {
    return (
      <div className="border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-full text-[11px] text-gray-500 underline underline-offset-2 cursor-pointer hover:text-gray-800"
        >
          인증번호로 로그인
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 border-t border-gray-100 pt-4"
      noValidate
    >
      <p className="text-[11px] text-gray-500">
        선생님 공통 인증번호와 이름으로 로그인합니다.
      </p>
      <div className="relative w-full">
        <input
          type={isCodeVisible ? "text" : "password"}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="인증번호"
          autoComplete="off"
          aria-label="인증번호"
          className={`${inputClassName(code !== "")} pr-8`}
        />
        <button
          type="button"
          onClick={() => setIsCodeVisible((prev) => !prev)}
          aria-label={isCodeVisible ? "인증번호 숨기기" : "인증번호 보기"}
          aria-pressed={isCodeVisible}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black cursor-pointer"
        >
          <EyeIcon crossed={!isCodeVisible} />
        </button>
      </div>
      <div className="relative w-full">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="이름"
          maxLength={NAME_MAX_LENGTH}
          autoComplete="name"
          aria-label="이름"
          className={`${inputClassName(name !== "")} pr-12`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-[10px] top-1/2 -translate-y-1/2 text-[12px] ${
            name ? "text-black" : "text-gray-500"
          }`}
        >
          선생님
        </span>
      </div>
      {error && (
        <p role="alert" className="text-[11px] text-red-500">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={!canSubmit}
        className={`w-full h-7 rounded text-[12px] font-medium transition-colors ${
          canSubmit
            ? "bg-[#ffee30] text-black hover:brightness-95 cursor-pointer"
            : "bg-gray-200 text-gray-500 cursor-not-allowed"
        }`}
      >
        {isPending ? "로그인 중..." : "인증번호로 로그인"}
      </button>
    </form>
  );
}

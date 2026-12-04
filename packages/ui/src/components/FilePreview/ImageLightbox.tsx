"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

import Close from "../../svg/Close";

interface ImageLightboxProps {
  src: string;
  alt: string;
  onClose: () => void;
}

// 미리보기 이미지를 화면 가득 크게 보여준다. 배경·닫기 버튼·Esc 로 닫는다.
export default function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const t = useTranslations("filePreview");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    // 열려 있는 동안 뒤 페이지가 스크롤되지 않게 막고, 닫히면 원래 값으로 되돌린다.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 sm:p-10"
    >
      <button
        ref={closeButtonRef}
        type="button"
        onClick={onClose}
        aria-label={t("close")}
        className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30"
      >
        <Close width={13} height={13} aria-hidden="true" />
      </button>

      {/* blob object URL 이라 next/image 최적화 대상이 아니다. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        // 이미지 자체를 눌렀을 때는 닫히지 않게 배경 클릭과 구분한다.
        onClick={(e) => e.stopPropagation()}
        className="max-h-full max-w-full object-contain"
      />
    </div>
  );
}

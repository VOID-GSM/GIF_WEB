"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";

import Close from "../../svg/Close";

interface ImageLightboxProps {
  src: string;
  alt: string;
  onClose: () => void;
}

// 미리보기 이미지를 화면 가득 크게 보여준다. 배경·닫기 버튼·Esc 로 닫는다.
// 공용 컴포넌트라 어디에 놓일지 모르므로, 조상의 transform·overflow·stacking context 에
// 갇히지 않게 document.body 로 띄운다. (클릭해야 열리므로 렌더 시점엔 항상 브라우저다)
export default function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const t = useTranslations("filePreview");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // 닫히면 연 요소(썸네일 버튼)로 포커스를 돌려준다.
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      // 모달 안에서 포커스를 받을 수 있는 요소는 닫기 버튼뿐이라 Tab 이 배경으로 나가지 않게 붙잡는다.
      if (e.key === "Tab") {
        e.preventDefault();
        closeButtonRef.current?.focus();
      }
    };

    // 열려 있는 동안 뒤 페이지가 스크롤되지 않게 막고, 닫히면 원래 값으로 되돌린다.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return createPortal(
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
    </div>,
    document.body,
  );
}

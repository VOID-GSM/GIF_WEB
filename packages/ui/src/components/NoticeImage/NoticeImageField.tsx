"use client";

import type { ChangeEvent, RefObject } from "react";
import { useTranslations } from "next-intl";

import {
  MAX_NOTICE_IMAGE_SIZE_MB,
  MAX_NOTICE_IMAGES,
  NOTICE_IMAGE_EXTENSIONS,
  type NoticeImageItem,
} from "@repo/lib";

import Close from "../../svg/Close";
import Plus from "../../svg/Plus";

const ACCEPT = NOTICE_IMAGE_EXTENSIONS.map((ext) => `.${ext}`).join(",");

interface NoticeImageFieldProps {
  images: NoticeImageItem[];
  onAdd: (files: File[]) => void;
  onRemove: (previewUrl: string) => void;
  // 마크다운 툴바의 이미지 버튼에서도 파일 선택창을 열 수 있게 앱이 ref를 넘긴다.
  inputRef: RefObject<HTMLInputElement | null>;
  // 등록 요청을 보낸 뒤에는 바꿔도 공지에 반영되지 않으므로 추가·삭제를 막는다.
  disabled?: boolean;
}

// 공지 작성 화면의 이미지 첨부 — 상태와 업로드는 @repo/lib의 useNoticeImages가 맡는다.
export default function NoticeImageField({
  images,
  onAdd,
  onRemove,
  inputRef,
  disabled = false,
}: NoticeImageFieldProps) {
  const t = useTranslations("noticeImage");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    // 지운 파일을 바로 다시 고를 수 있게 값을 비운다.
    e.target.value = "";
    if (files.length > 0) onAdd(files);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-[13px] font-medium text-gray-700">
            {t("label")}
          </span>
          <span className="rounded-full bg-gray-100 px-1.5 py-px text-[10px] font-medium text-gray-500">
            {t("optional")}
          </span>
        </div>
        <span className="text-[11px] font-medium text-gray-400">
          {images.length}/{MAX_NOTICE_IMAGES}
        </span>
      </div>
      <p className="text-[12px] text-gray-400">
        {t("hint", { size: MAX_NOTICE_IMAGE_SIZE_MB })}
      </p>

      <ul className="flex flex-wrap gap-2">
        {images.map(({ previewUrl, name, url }) => (
          <li
            key={previewUrl}
            aria-busy={!url}
            className="relative size-20 overflow-hidden rounded-[10px] border border-gray-200 bg-gray-100"
          >
            {/* object URL이라 next/image 최적화 대상이 아니다. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt={name} className="size-full object-cover" />
            {!url && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-[11px] font-medium text-white">
                {t("uploading")}
              </span>
            )}
            <button
              type="button"
              onClick={() => onRemove(previewUrl)}
              disabled={disabled}
              aria-label={t("remove", { name })}
              className="absolute top-1 right-1 grid size-5 cursor-pointer place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Close width={8} height={8} aria-hidden="true" />
            </button>
          </li>
        ))}
        {images.length < MAX_NOTICE_IMAGES && (
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
              aria-label={t("addLabel")}
              className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-gray-300 bg-white text-[11px] font-medium text-gray-500 transition-colors hover:border-gray-400 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus width={12} height={12} aria-hidden="true" />
              {t("add")}
            </button>
          </li>
        )}
      </ul>

      {/* 비활성화된 input은 click()으로도 열리지 않아, 툴바의 이미지 버튼도 함께 막힌다. */}
      <input
        ref={inputRef}
        disabled={disabled}
        type="file"
        accept={ACCEPT}
        multiple
        onChange={handleChange}
        className="hidden"
      />
    </div>
  );
}

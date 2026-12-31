"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import {
  RETROSPECTIVE_IMAGE_EXTENSIONS,
  useUploadRetrospectiveImage,
} from "@/entities/retrospective";

interface RetrospectiveThumbnailPickerProps {
  value: string | null;
  onChange: (url: string | null) => void;
}

const ACCEPT = RETROSPECTIVE_IMAGE_EXTENSIONS.map((ext) => `.${ext}`).join(",");

// 대표 이미지를 올리거나 지운다. 본문에 넣은 이미지와는 별개이고, 올리지 않으면 썸네일 없이 저장된다.
// 목록 카드·상세 화면과 같은 16:9로 보여 줘서 실제로 잘려 보이는 모습을 미리 알 수 있다.
export default function RetrospectiveThumbnailPicker({
  value,
  onChange,
}: RetrospectiveThumbnailPickerProps) {
  const t = useTranslations("retrospective.thumbnail");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const { mutate: upload, isPending: isUploading } =
    useUploadRetrospectiveImage();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    upload(file, { onSuccess: (url) => onChange(url) });
  };

  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-gray-900">
          {t("title")}
        </h2>
        <p className="text-[11px] text-gray-400">{t("hint")}</p>
      </div>

      {value ? (
        <div className="relative flex aspect-[16/9] w-full max-w-[400px] items-center justify-center overflow-hidden rounded-[10px] border border-gray-200 bg-gray-100">
          {brokenUrl === value ? (
            <span className="text-[12px] text-gray-400">{t("broken")}</span>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={t("preview")}
              className="h-full w-full object-cover"
              onError={() => setBrokenUrl(value)}
            />
          )}
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={t("removeLabel")}
            className="absolute top-2 right-2 cursor-pointer rounded-full border border-gray-200 bg-white px-3 py-1 text-[12px] font-medium text-gray-600 shadow-sm transition-colors hover:border-red-300 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
          >
            {t("remove")}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="flex aspect-[16/9] w-full max-w-[400px] cursor-pointer items-center justify-center rounded-[10px] border border-dashed border-gray-200 text-[13px] text-gray-500 transition-colors hover:border-gray-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600 disabled:cursor-wait disabled:opacity-60"
        >
          {isUploading ? t("uploading") : t("upload")}
        </button>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT}
        onChange={handleFileChange}
        className="hidden"
      />
    </section>
  );
}

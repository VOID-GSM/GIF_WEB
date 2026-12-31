"use client";

import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";

import {
  RETROSPECTIVE_IMAGE_EXTENSIONS,
  extractUploadedImageUrls,
  useUploadRetrospectiveImage,
} from "@/entities/retrospective";

interface RetrospectiveThumbnailPickerProps {
  content: string;
  value: string | null;
  onChange: (url: string | null) => void;
}

const ACCEPT = RETROSPECTIVE_IMAGE_EXTENSIONS.map((ext) => `.${ext}`).join(",");

// 목록 카드에 보일 대표 이미지를 고른다.
// 후보는 본문에 올린 이미지 + 직접 올린 이미지이고, 고르지 않으면 썸네일 없이 저장된다.
export default function RetrospectiveThumbnailPicker({
  content,
  value,
  onChange,
}: RetrospectiveThumbnailPickerProps) {
  const t = useTranslations("retrospective.thumbnail");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [brokenUrls, setBrokenUrls] = useState<string[]>([]);
  const { mutate: upload, isPending: isUploading } =
    useUploadRetrospectiveImage();

  // 본문에서 지운 이미지라도 이미 고른 썸네일이면 후보에 남겨 둔다
  const candidates = useMemo(() => {
    const urls = extractUploadedImageUrls(content);
    if (value && !urls.includes(value)) urls.unshift(value);
    return urls;
  }, [content, value]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    upload(file, { onSuccess: (url) => onChange(url) });
  };

  const optionClass = (selected: boolean) =>
    `relative flex h-[68px] w-[104px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[10px] border text-[12px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600 ${
      selected
        ? "border-yellow-600 ring-2 ring-yellow-600/30"
        : "border-gray-200 hover:border-gray-400"
    }`;

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-gray-900">
          {t("title")}
        </h2>
        <p className="text-[11px] text-gray-400">{t("hint")}</p>
      </div>

      <div
        role="radiogroup"
        aria-label={t("title")}
        className="flex gap-2 overflow-x-auto pb-1"
      >
        <button
          type="button"
          role="radio"
          aria-checked={value === null}
          onClick={() => onChange(null)}
          className={`${optionClass(value === null)} bg-gray-100 text-gray-500`}
        >
          {t("none")}
        </button>

        {candidates.map((url, index) => (
          <button
            key={url}
            type="button"
            role="radio"
            aria-checked={value === url}
            aria-label={t("select", { index: index + 1 })}
            onClick={() => onChange(url)}
            className={`${optionClass(value === url)} bg-gray-100`}
          >
            {brokenUrls.includes(url) ? (
              <span className="text-gray-400">{t("broken")}</span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={url}
                alt=""
                className="h-full w-full object-cover"
                onError={() =>
                  setBrokenUrls((prev) =>
                    prev.includes(url) ? prev : [...prev, url],
                  )
                }
              />
            )}
          </button>
        ))}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className={`${optionClass(false)} border-dashed text-gray-500 disabled:cursor-wait disabled:opacity-60`}
        >
          {isUploading ? t("uploading") : t("upload")}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT}
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </section>
  );
}

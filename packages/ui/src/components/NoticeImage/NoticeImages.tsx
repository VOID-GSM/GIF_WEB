"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";

import { resolveApiFileUrl } from "@repo/lib";

import ImageLightbox from "../FilePreview/ImageLightbox";

interface NoticeImagesProps {
  // 서버 배포 전 응답에는 없을 수 있다.
  imageUrls?: string[];
}

// 공지 상세의 첨부 이미지 — 올린 순서대로 보여주고, 누르면 크게 본다.
export default function NoticeImages({ imageUrls }: NoticeImagesProps) {
  const t = useTranslations("noticeImage");
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const [opened, setOpened] = useState<{ src: string; alt: string } | null>(
    null,
  );
  const closeLightbox = useCallback(() => setOpened(null), []);

  if (!imageUrls?.length) return null;

  return (
    <>
      <ul className="flex flex-col gap-3">
        {imageUrls.map((imageUrl, index) => {
          // 업로드 파일(/files/**)은 인증 없이 열려 있어 <img>에 바로 건다.
          const src = resolveApiFileUrl(imageUrl);
          const alt = t("alt", { index: index + 1 });

          return (
            <li key={imageUrl}>
              {failedUrls.includes(imageUrl) ? (
                <p className="rounded-[10px] border border-gray-200 bg-gray-100 py-8 text-center text-[13px] font-medium text-gray-400">
                  {t("loadError")}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setOpened({ src, alt })}
                  aria-label={t("expand", { index: index + 1 })}
                  className="block max-w-full cursor-zoom-in overflow-hidden rounded-[10px] border border-gray-200"
                >
                  {/* API 서버에서 내려오는 동적 URL이라 next/image 대신 img를 쓴다. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={alt}
                    onError={() => setFailedUrls((prev) => [...prev, imageUrl])}
                    className="h-auto max-w-full"
                  />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {opened && <ImageLightbox {...opened} onClose={closeLightbox} />}
    </>
  );
}

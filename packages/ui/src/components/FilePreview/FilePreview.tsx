"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import ImageLightbox from "./ImageLightbox";
import {
  canAttemptPreview,
  getPreviewKind,
  getPreviewKindFromMime,
} from "./lib";
import { useFileObjectUrl } from "./useFileObjectUrl";

interface FilePreviewProps {
  /** 아직 업로드하지 않고 방금 고른 파일 */
  file?: File | null;
  /** 서버에 저장된 파일 경로 */
  filePath?: string;
  fileName: string;
  /** 이미지를 눌렀을 때 새 탭 대신 화면 위 크게 보기(라이트박스)로 연다. */
  expandable?: boolean;
  /** 받아보니 이미지·PDF 가 아니어서 그릴 수 없을 때 알린다. */
  onUnavailable?: () => void;
}

// 이미지·PDF 만 그린다. 그 외 형식이면 null 을 돌려주고 호출부의 파일 카드만 남는다.
export default function FilePreview({
  file,
  filePath,
  fileName,
  expandable = false,
  onUnavailable,
}: FilePreviewProps) {
  const t = useTranslations("filePreview");
  const [isExpanded, setIsExpanded] = useState(false);
  const closeLightbox = useCallback(() => setIsExpanded(false), []);
  const source = file ?? filePath;
  const { objectUrl, mimeType, status } = useFileObjectUrl(
    source ?? undefined,
    canAttemptPreview(fileName),
  );

  // 파일명으로 먼저 정하고, 확장자가 없으면 내려받은 MIME 타입으로 판별한다.
  const kind = getPreviewKind(fileName) ?? getPreviewKindFromMime(mimeType);
  const isUnavailable = status === "ready" && !kind;

  useEffect(() => {
    if (isUnavailable) onUnavailable?.();
  }, [isUnavailable, onUnavailable]);

  if (!source || !canAttemptPreview(fileName)) return null;
  // 받아보니 그릴 수 없는 형식이면 아무것도 그리지 않는다.
  if (isUnavailable) return null;

  if (status === "error") {
    return (
      <div className="flex h-[120px] items-center justify-center bg-gray-100 px-4 text-center text-[12px] text-gray-500">
        {t("error")}
      </div>
    );
  }

  if (status !== "ready" || !objectUrl) {
    return (
      <div className="flex h-[120px] items-center justify-center bg-gray-100 text-[12px] text-gray-500">
        {t("loading")}
      </div>
    );
  }

  if (kind === "image" && expandable) {
    return (
      <>
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          className="block w-full cursor-zoom-in bg-gray-100"
          aria-label={t("expand", { fileName })}
        >
          {/* blob object URL 이라 next/image 최적화 대상이 아니다. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={objectUrl}
            alt={fileName}
            className="mx-auto max-h-[320px] w-auto max-w-full object-contain"
          />
        </button>
        {isExpanded && (
          <ImageLightbox
            src={objectUrl}
            alt={fileName}
            onClose={closeLightbox}
          />
        )}
      </>
    );
  }

  if (kind === "image") {
    return (
      <a
        href={objectUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block bg-gray-100"
        aria-label={t("openOriginal", { fileName })}
      >
        {/* blob object URL 이라 next/image 최적화 대상이 아니다. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={objectUrl}
          alt={fileName}
          className="mx-auto max-h-[320px] w-auto max-w-full object-contain"
        />
      </a>
    );
  }

  // 모바일 브라우저(iOS Safari·Android Chrome)는 iframe 안의 PDF 를 거의 그리지 못하므로
  // 브라우저 자체 뷰어로 여는 길을 함께 둔다.
  return (
    <div>
      <iframe
        src={objectUrl}
        title={t("title", { fileName })}
        className="block h-[280px] w-full bg-gray-100 sm:h-[420px]"
      />
      <div className="flex justify-end border-t border-gray-200 bg-white px-3 py-2">
        <a
          href={objectUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("openInNewTabLabel", { fileName })}
          className="text-[12px] font-medium text-gray-700 underline underline-offset-2 transition-colors hover:text-gray-900"
        >
          {t("openInNewTab")}
        </a>
      </div>
    </div>
  );
}

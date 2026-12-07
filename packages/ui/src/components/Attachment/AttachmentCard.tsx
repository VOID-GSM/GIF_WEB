"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";

import FilePreview from "../FilePreview/FilePreview";
import {
  canAttemptPreview,
  getPreviewKind,
  getPreviewKindFromMime,
} from "../FilePreview/lib";
import Close from "../../svg/Close";
import FileIcon from "../../svg/File";

const formatFileSize = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
};

interface AttachmentCardProps {
  /** 아직 업로드하지 않고 방금 고른 파일 */
  file?: File | null;
  /** 서버에 저장된 파일 경로 */
  filePath?: string;
  fileName: string;
  fileSize?: number;
  /** 넘기면 첨부를 지우는 버튼이 보인다. */
  onRemove?: () => void;
  /** 넘기면 원본을 내려받을 수 있다. */
  onDownload?: () => void;
  isDownloading?: boolean;
  /** 제출 중처럼 첨부를 바꾸면 안 될 때 지우기를 막는다. */
  disabled?: boolean;
}

// 첨부파일 한 개를 보여준다.
// 이미지·PDF 는 내려받지 않고 바로 확인할 수 있게 미리보기로, 그 외 형식은 파일 카드로 보여준다.
export default function AttachmentCard({
  file,
  filePath,
  fileName,
  fileSize,
  onRemove,
  onDownload,
  isDownloading = false,
  disabled = false,
}: AttachmentCardProps) {
  const t = useTranslations("filePreview");
  const sizeLabel = typeof fileSize === "number" ? formatFileSize(fileSize) : "";
  // 확장자 없는 서버 파일은 받아본 뒤에야 미리보기 가능 여부를 알 수 있다.
  // 그릴 수 없다고 판명된 경로를 기억해 두고 파일 카드로 되돌린다.
  const [unavailablePath, setUnavailablePath] = useState<string | null>(null);
  const handleUnavailable = useCallback(() => {
    if (!file && filePath) setUnavailablePath(filePath);
  }, [file, filePath]);

  // FilePreview 와 같은 기준(확장자 우선)을 먼저 따라야 빈 미리보기 박스가 생기지 않는다.
  // 방금 고른 파일은 MIME 타입을 바로 알 수 있어, 확장자가 없을 때 받아볼 필요 없이 판별한다.
  const isPreviewable = file
    ? canAttemptPreview(fileName) &&
      (getPreviewKind(fileName) ?? getPreviewKindFromMime(file.type)) !== null
    : canAttemptPreview(fileName) && unavailablePath !== filePath;

  const handleDownload = () => {
    if (!isDownloading) onDownload?.();
  };

  // 미리보기가 곧 파일이라 아래에 파일 카드를 겹치지 않고,
  // 지우기는 미리보기 위에 얹고 이름은 밑에 캡션으로 적는다.
  if (isPreviewable) {
    return (
      <div>
        <div className="relative overflow-hidden rounded-[10px] border border-gray-200">
          <FilePreview
            file={file}
            filePath={filePath}
            fileName={fileName}
            expandable
            onUnavailable={handleUnavailable}
          />

          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              aria-label={t("remove", { fileName })}
              className="absolute top-2 right-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Close width={11} height={11} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-2 flex items-baseline gap-2 text-[12px]">
          <span className="min-w-0 truncate font-medium text-gray-700">
            {fileName}
          </span>
          {sizeLabel && (
            <span className="shrink-0 text-gray-400">{sizeLabel}</span>
          )}

          {/* 미리보기만으로는 원본을 받을 수 없으므로 내려받기를 함께 둔다. */}
          {onDownload && (
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="ml-auto shrink-0 cursor-pointer font-medium text-gray-700 underline underline-offset-2 transition-colors hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDownloading ? t("downloading") : t("download")}
            </button>
          )}
        </div>
      </div>
    );
  }

  const fileInfo = (
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <FileIcon className="h-[18px] w-[15px] shrink-0" />
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-[13px] font-medium text-gray-700">
          {fileName}
        </span>
        {sizeLabel && (
          <span className="text-[11px] text-gray-500">{sizeLabel}</span>
        )}
      </div>
    </div>
  );

  // 미리보기가 안 되는 형식은 카드 전체를 눌러 내려받는다.
  if (onDownload) {
    return (
      <button
        type="button"
        onClick={handleDownload}
        disabled={isDownloading}
        className="flex w-full items-center justify-between gap-3 rounded-[10px] border border-gray-200 bg-white px-3.5 py-2.5 text-left transition-colors hover:border-yellow-600 hover:bg-yellow-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {fileInfo}
      </button>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-[10px] border border-gray-200 bg-white px-3.5 py-2.5">
      {fileInfo}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={t("remove", { fileName })}
          className="shrink-0 cursor-pointer text-gray-400 transition-colors hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Close width={13} height={13} />
        </button>
      )}
    </div>
  );
}

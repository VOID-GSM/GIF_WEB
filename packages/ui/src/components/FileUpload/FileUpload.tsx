"use client";

import Image from "next/image";
import { useRef, useState, useEffect, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";

import Close from "../../svg/Close";
import DashedBorder from "../../svg/DashedBorder";
import Upload from "../../svg/Upload";

interface FileUploadProps {
  onChange?: (file: File | null) => void;
  className?: string;
  // 이미 등록된 이미지 URL — 새 파일을 고르기 전까지 미리보기로 보여준다.
  // 서버 이미지를 지우는 기능은 없으므로 이 이미지에는 삭제 버튼을 두지 않는다.
  initialImageUrl?: string;
}

export default function FileUpload({
  onChange,
  className = "",
  initialImageUrl,
}: FileUploadProps) {
  const t = useTranslations("fileUpload");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const displayUrl = previewUrl ?? initialImageUrl ?? null;
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const applyFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setPreviewUrl(URL.createObjectURL(file));
    onChange?.(file);
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onChange?.(null);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) applyFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) applyFile(file);
  };

  return (
    <div className={`relative shrink-0 overflow-hidden rounded-lg ${className}`}>
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex h-full w-full flex-col items-center justify-center gap-4 bg-gray-100 transition-colors ${
          isDragging ? "text-gray-300 bg-gray-50" : "text-gray-600 hover:text-gray-500"
        }`}
      >
        {displayUrl ? (
          <Image
            src={displayUrl}
            alt="thumbnail preview"
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <>
            <DashedBorder />
            <Upload width={98} height={39} />
            <span>{t("upload")}</span>
          </>
        )}
      </button>

      {previewUrl && (
        <button
          type="button"
          onClick={handleRemove}
          className="absolute top-2 right-2 z-10 grid size-6 place-items-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
        >
          <Close />
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />
    </div>
  );
}
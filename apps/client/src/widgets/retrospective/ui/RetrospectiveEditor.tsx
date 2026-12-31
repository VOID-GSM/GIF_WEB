"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Markdown } from "@repo/ui";

import {
  RETROSPECTIVE_IMAGE_EXTENSIONS,
  toImageAltText,
  useUploadRetrospectiveImage,
  validateRetrospectiveImageFile,
} from "@/entities/retrospective";
import {
  applyToolbarItem,
  EditorToolbar,
  type ToolbarItem,
} from "@/shared/ui/markdown-toolbar";

import type { EditorMode } from "../lib/editorMode";
import EditorModeTabs from "./EditorModeTabs";

export type { EditorMode };

interface RetrospectiveEditorProps {
  value: string;
  onChange: (value: string) => void;
  /** 상위에서 레이아웃(사이드 패널 폭 등)을 같이 조정할 수 있도록 모드를 알려준다 */
  onModeChange?: (mode: EditorMode) => void;
}

const IMAGE_ACCEPT = RETROSPECTIVE_IMAGE_EXTENSIONS.map((ext) => `.${ext}`).join(
  ",",
);

export default function RetrospectiveEditor({
  value,
  onChange,
  onModeChange,
}: RetrospectiveEditorProps) {
  const t = useTranslations("retrospective.editor");
  const [mode, setMode] = useState<EditorMode>("write");
  const [isDragOver, setIsDragOver] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadImage = useUploadRetrospectiveImage();
  const uploadSeqRef = useRef(0);
  // 업로드가 끝나는 사이에 본문이 바뀌어도 최신 값에서 자리표시를 찾도록 ref 로도 들고 있는다
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const changeMode = (next: EditorMode) => {
    setMode(next);
    onModeChange?.(next);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => onModeChange?.(mode), []);

  // 본문의 [at, at + length) 를 text 로 바꾼다. 포커스는 옮기지 않는다.
  // 사용자가 본문에 커서를 두고 있으면, 바뀐 길이만큼 커서 위치만 보정한다.
  const replaceRange = (at: number, length: number, text: string) => {
    const current = valueRef.current;
    const next = `${current.slice(0, at)}${text}${current.slice(at + length)}`;
    const textarea = textareaRef.current;
    const selection =
      textarea && document.activeElement === textarea
        ? { start: textarea.selectionStart, end: textarea.selectionEnd }
        : null;

    valueRef.current = next;
    onChange(next);
    if (!textarea || !selection) return;

    const shift = (pos: number) => {
      if (pos < at || (pos === at && length > 0)) return pos;
      if (pos >= at + length) return pos + text.length - length;
      return at + text.length;
    };
    requestAnimationFrame(() => {
      textarea.setSelectionRange(shift(selection.start), shift(selection.end));
    });
  };

  // 이미지마다 커서 자리에 자리표시(![… 올리는 중 #n]())를 먼저 넣고, 업로드가 끝나면
  // 그 자리표시를 찾아 ![이름](url) 로 바꾼다. 그 사이 앞부분을 고쳐도 엉뚱한 곳에 끼지 않는다.
  // 앞뒤 줄과 붙지 않게 이미지 한 줄을 따로 둔다.
  const uploadAndInsert = async (files: File[]) => {
    // 형식·크기가 맞지 않는 파일은 자리표시 없이 훅의 안내 토스트만 띄운다
    const invalid = files.filter((file) => validateRetrospectiveImageFile(file));
    for (const file of invalid) void uploadImage.mutateAsync(file).catch(() => {});
    const valid = files.filter((file) => !validateRetrospectiveImageFile(file));
    if (valid.length === 0) return;

    const position =
      textareaRef.current?.selectionEnd ?? valueRef.current.length;
    const before = valueRef.current.slice(0, position);
    const lead = before.length === 0 || before.endsWith("\n") ? "" : "\n";
    const items = valid.map((file) => {
      uploadSeqRef.current += 1;
      const alt = toImageAltText(file.name);
      const label = t("imageUploadingPlaceholder", { name: alt });
      return { file, alt, token: `![${label} #${uploadSeqRef.current}]()\n` };
    });
    replaceRange(position, 0, lead + items.map((item) => item.token).join(""));

    for (const { file, alt, token } of items) {
      let replacement = "";
      try {
        const url = await uploadImage.mutateAsync(file);
        replacement = `![${alt}](${url})\n`;
      } catch {
        // 안내 토스트는 훅에서 띄운다. 자리표시만 지우고 나머지 파일은 계속 올린다.
      }
      // 사용자가 자리표시를 지웠거나 고쳤으면 아무것도 넣지 않는다
      const at = valueRef.current.indexOf(token);
      if (at !== -1) replaceRange(at, token.length, replacement);
    }
  };

  const applyItem = (item: ToolbarItem) => {
    if (item.key === "image") {
      if (!uploadImage.isPending) fileInputRef.current?.click();
      return;
    }

    const textarea = textareaRef.current;
    if (!textarea) return;

    const result = applyToolbarItem(
      value,
      { start: textarea.selectionStart, end: textarea.selectionEnd },
      item,
    );
    if (!result) return;
    const { next, cursor } = result;

    onChange(next);

    // 값 반영 후 커서를 되돌려 놓는다
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const imageFilesOf = (list: FileList | null | undefined) =>
    Array.from(list ?? []).filter((file) => file.type.startsWith("image/"));

  // 캡처 도구 등에서 붙여 넣은 이미지는 바로 올린다. 글자만 붙여 넣으면 평소대로 둔다.
  // Excel·PowerPoint 등은 텍스트와 미리보기 이미지를 함께 넣으므로, 텍스트가 있으면 텍스트를 우선한다.
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (e.clipboardData.getData("text/plain").length > 0) return;
    const files = imageFilesOf(e.clipboardData.files);
    if (files.length === 0) return;
    e.preventDefault();
    void uploadAndInsert(files);
  };

  // 파일을 놓으면 브라우저가 그 파일을 열지 않도록 항상 기본 동작을 막는다.
  // 이미지가 아닌 파일(PDF, type 이 비어 있는 HEIC 등)은 업로드 훅의 확장자 검사에서 안내 토스트를 띄운다.
  const handleDrop = (e: React.DragEvent<HTMLTextAreaElement>) => {
    setIsDragOver(false);
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    void uploadAndInsert(Array.from(e.dataTransfer.files));
  };

  const handleDragOver = (e: React.DragEvent<HTMLTextAreaElement>) => {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    setIsDragOver(true);
  };

  return (
    <div className="flex flex-col gap-2">
      <EditorModeTabs mode={mode} onChange={changeMode} charCount={value.length} />

      {mode !== "preview" && (
        <EditorToolbar
          onItemClick={applyItem}
          imageEnabled
          imageBusy={uploadImage.isPending}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        hidden
        onChange={(e) => {
          void uploadAndInsert(Array.from(e.target.files ?? []));
          // 같은 파일을 다시 골라도 change 가 일어나도록 비운다
          e.target.value = "";
        }}
      />

      <div
        className={
          mode === "split" ? "grid grid-cols-1 gap-3 lg:grid-cols-2" : ""
        }
      >
        {mode !== "preview" && (
          <div className="relative">
            <label htmlFor="retrospective-content" className="sr-only">
              {t("contentLabel")}
            </label>
            <textarea
              id="retrospective-content"
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onPaste={handlePaste}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={() => setIsDragOver(false)}
              placeholder={t("contentPlaceholder")}
              className={`thin-scrollbar w-full resize-none rounded-[10px] border bg-white px-4 py-3 text-[13px] leading-relaxed font-medium text-black outline-none transition-colors placeholder:text-gray-400 focus:border-yellow-600 ${
                isDragOver
                  ? "border-dashed border-yellow-600 bg-yellow-50"
                  : "border-gray-200"
              } ${mode === "split" ? "h-[420px]" : "h-[560px]"}`}
            />
            {uploadImage.isPending && (
              <span
                role="status"
                className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-gray-900/80 px-2.5 py-1 text-[11px] font-medium text-white"
              >
                {t("imageUploading")}
              </span>
            )}
          </div>
        )}

        {mode !== "write" && (
          <div
            className={`thin-scrollbar overflow-y-auto rounded-[10px] border border-gray-200 bg-white px-4 py-3 ${
              mode === "split" ? "h-[420px]" : "h-[560px]"
            }`}
          >
            {value.trim() ? (
              <Markdown content={value} />
            ) : (
              <p className="text-[13px] text-gray-400">
                {t("emptyPreview")}
              </p>
            )}
          </div>
        )}
      </div>

      {mode !== "preview" && (
        <p className="text-[11px] text-gray-400">{t("imageHint")}</p>
      )}
    </div>
  );
}

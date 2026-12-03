"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Markdown, insertTextareaText } from "@repo/ui";

import type { EditorMode } from "../lib/editorMode";
import EditorModeTabs from "./EditorModeTabs";
import EditorToolbar, { type ToolbarItem } from "./EditorToolbar";

export type { EditorMode };

interface RetrospectiveEditorProps {
  value: string;
  onChange: (value: string) => void;
  /** 상위에서 레이아웃(사이드 패널 폭 등)을 같이 조정할 수 있도록 모드를 알려준다 */
  onModeChange?: (mode: EditorMode) => void;
}

export default function RetrospectiveEditor({
  value,
  onChange,
  onModeChange,
}: RetrospectiveEditorProps) {
  const t = useTranslations("retrospective.editor");
  const [mode, setMode] = useState<EditorMode>("write");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const changeMode = (next: EditorMode) => {
    setMode(next);
    onModeChange?.(next);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => onModeChange?.(mode), []);

  const applyItem = (item: ToolbarItem) => {
    if (item.disabled) {
      toast.info(t("imageComingSoon"));
      return;
    }

    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.slice(start, end);

    // 값을 통째로 바꾸지 않고 해당 구간에만 넣어 Ctrl+Z 실행 취소 기록을 유지한다.
    // 삽입 시 input 이벤트가 발생해 textarea의 onChange로 값이 반영된다.
    if (item.prefix) {
      // 줄 시작 위치를 찾아 접두어를 붙인다.
      // [lineStart, end] 구간을 통째로 바꿔야 Ctrl+Z 시 원래 선택 영역이 다시 선택된다.
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      insertTextareaText(textarea, {
        start: lineStart,
        end,
        text: `${item.prefix}${value.slice(lineStart, end)}`,
        cursor: end + item.prefix.length,
      });
    } else if (item.wrap) {
      const [open, close] = item.wrap;
      insertTextareaText(textarea, {
        start,
        end,
        text: `${open}${selected}${close}`,
        cursor: start + open.length + selected.length,
      });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <EditorModeTabs mode={mode} onChange={changeMode} charCount={value.length} />

      {mode !== "preview" && <EditorToolbar onItemClick={applyItem} />}

      <div
        className={
          mode === "split" ? "grid grid-cols-1 gap-3 lg:grid-cols-2" : ""
        }
      >
        {mode !== "preview" && (
          <div>
            <label htmlFor="retrospective-content" className="sr-only">
              {t("contentLabel")}
            </label>
            <textarea
              id="retrospective-content"
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={t("contentPlaceholder")}
              className={`thin-scrollbar w-full resize-none rounded-[10px] border border-gray-200 bg-white px-4 py-3 text-[13px] leading-relaxed font-medium text-black outline-none transition-colors placeholder:text-gray-400 focus:border-yellow-600 ${
                mode === "split" ? "h-[420px]" : "h-[560px]"
              }`}
            />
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
    </div>
  );
}

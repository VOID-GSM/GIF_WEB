"use client";

import { useTranslations } from "next-intl";
import type { ReactNode, RefObject } from "react";
import { toast } from "sonner";
import { insertTextareaText } from "@repo/ui";

import {
  BoldIcon,
  CodeIcon,
  H1Icon,
  H2Icon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  QuoteIcon,
  UnderlineIcon,
} from "../lib/toolbarIcons";

// 학생 앱 회고록 에디터 툴바(widgets/retrospective/ui/EditorToolbar)와 같은 구성·동작이다.

interface ToolbarItem {
  key: string;
  title: string;
  icon: ReactNode;
  /** 선택 영역을 감싸는 형태 (굵게·기울임 등) */
  wrap?: [string, string];
  /** 줄 앞에 붙는 형태 (제목·목록 등) */
  prefix?: string;
  /** 아직 지원하지 않는 기능 (이미지 업로드 등) */
  disabled?: boolean;
}

const TOOLBAR_ITEMS: ToolbarItem[] = [
  { key: "bold", title: "bold", icon: <BoldIcon />, wrap: ["**", "**"] },
  { key: "italic", title: "italic", icon: <ItalicIcon />, wrap: ["_", "_"] },
  {
    key: "underline",
    title: "underline",
    icon: <UnderlineIcon />,
    wrap: ["<u>", "</u>"],
  },
  { key: "h1", title: "h1", icon: <H1Icon />, prefix: "# " },
  { key: "h2", title: "h2", icon: <H2Icon />, prefix: "## " },
  { key: "list", title: "list", icon: <ListIcon />, prefix: "- " },
  { key: "quote", title: "quote", icon: <QuoteIcon />, prefix: "> " },
  {
    key: "code",
    title: "code",
    icon: <CodeIcon />,
    wrap: ["```\n", "\n```"],
  },
  {
    key: "link",
    title: "link",
    icon: <LinkIcon />,
    wrap: ["[", "](https://)"],
  },
  {
    key: "image",
    title: "image",
    icon: <ImageIcon />,
    disabled: true,
  },
];

interface MarkdownToolbarProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  maxLength?: number;
}

export default function MarkdownToolbar({
  textareaRef,
  value,
  maxLength,
}: MarkdownToolbarProps) {
  const t = useTranslations("markdownToolbar");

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

    let insertStart: number;
    let insertEnd: number;
    let text: string;
    let cursor: number;

    if (item.prefix) {
      // 줄 시작 위치를 찾아 접두어를 붙인다.
      // [lineStart, end] 구간을 통째로 바꿔야 Ctrl+Z 시 원래 선택 영역이 다시 선택된다.
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      insertStart = lineStart;
      insertEnd = end;
      text = `${item.prefix}${value.slice(lineStart, end)}`;
      cursor = end + item.prefix.length;
    } else if (item.wrap) {
      const [open, close] = item.wrap;
      insertStart = start;
      insertEnd = end;
      text = `${open}${selected}${close}`;
      cursor = start + open.length + selected.length;
    } else {
      return;
    }

    // 공지는 글자 수 제한이 있어, 넘치면 잘리지 않도록 아예 넣지 않고 안내한다.
    const nextLength = value.length - (insertEnd - insertStart) + text.length;
    if (maxLength !== undefined && nextLength > maxLength) {
      toast.info(t("maxLengthExceeded"));
      return;
    }

    // 값을 통째로 바꾸지 않고 해당 구간에만 넣어 Ctrl+Z 실행 취소 기록을 유지한다.
    // 삽입 시 input 이벤트가 발생해 textarea의 onChange로 값이 반영된다.
    insertTextareaText(textarea, {
      start: insertStart,
      end: insertEnd,
      text,
      cursor,
    });
  };

  return (
    <div
      role="toolbar"
      aria-label={t("label")}
      className="flex flex-wrap justify-evenly gap-2 rounded-[10px] border border-gray-200 bg-gray-100 p-1.5"
    >
      {TOOLBAR_ITEMS.map((item) => (
        <div key={item.key} className="group relative">
          <button
            type="button"
            aria-label={t(item.title)}
            aria-disabled={item.disabled}
            onClick={() => applyItem(item)}
            className={`flex h-7 w-8 cursor-pointer items-center justify-center rounded-[6px] text-gray-600 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-yellow-600 ${
              item.disabled
                ? "opacity-40 hover:bg-transparent"
                : "hover:scale-110 hover:bg-white hover:text-gray-900 dark:hover:bg-gray-700 dark:hover:text-white"
            }`}
          >
            {item.icon}
          </button>
          <span
            role="tooltip"
            className="pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-10 -translate-x-1/2 translate-y-1 rounded-[6px] bg-gray-900 px-2 py-1 text-[11px] font-medium whitespace-nowrap text-white opacity-0 transition-all duration-150 delay-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
          >
            {t(item.title)}
          </span>
        </div>
      ))}
    </div>
  );
}

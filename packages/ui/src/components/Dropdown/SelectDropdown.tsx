"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";

import Chevron from "../../svg/Chevron";

export interface SelectDropdownOption<T extends string | number> {
  value: T;
  label: string;
  // 라벨 오른쪽에 보조 정보(예: 학년 뱃지)를 붙일 때 사용한다.
  badge?: ReactNode;
}

interface SelectDropdownProps<T extends string | number> {
  value: T | undefined;
  options: SelectDropdownOption<T>[];
  onChange: (value: T | undefined) => void;
  ariaLabel: string;
  // 지정하면 목록 맨 위에 "선택 해제(전체)" 항목을 둔다.
  allLabel?: string;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
  menuClassName?: string;
}

type Item<T extends string | number> = {
  value: T | undefined;
  label: string;
  badge?: ReactNode;
};

export default function SelectDropdown<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
  allLabel,
  placeholder,
  searchable = false,
  searchPlaceholder,
  className = "",
  menuClassName = "",
}: SelectDropdownProps<T>) {
  const t = useTranslations("selectDropdown");
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();
  // 마우스 hover로 activeIndex가 바뀔 때는 스크롤하지 않고, 키보드 이동·열기 때만 스크롤한다.
  const shouldScrollRef = useRef(false);
  // 열린 상태에서 Space로 선택한 뒤 keyup의 click이 목록을 다시 여는 것을 막는다.
  const spaceHandledRef = useRef(false);

  const items = useMemo<Item<T>[]>(() => {
    const keyword = query.trim().toLowerCase();
    const filtered = keyword
      ? options.filter((o) => o.label.toLowerCase().includes(keyword))
      : options;
    // 검색 중에는 "전체" 항목을 숨겨 결과만 보이게 한다.
    return allLabel !== undefined && !keyword
      ? [{ value: undefined, label: allLabel }, ...filtered]
      : filtered;
  }, [options, query, allLabel]);

  const selected = options.find((o) => o.value === value);
  const triggerLabel = selected?.label ?? allLabel ?? placeholder ?? t("placeholder");

  const close = (restoreFocus = true) => {
    setIsOpen(false);
    setQuery("");
    setActiveIndex(-1);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const open = () => {
    setIsOpen(true);
    setQuery("");
    const all = allLabel !== undefined ? 1 : 0;
    const selectedIndex = options.findIndex((o) => o.value === value);
    shouldScrollRef.current = true;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex + all : 0);
  };

  const select = (item: Item<T>) => {
    onChange(item.value);
    close();
  };

  // 바깥을 클릭하면 닫는다.
  useEffect(() => {
    if (!isOpen) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setQuery("");
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [isOpen]);

  // 열리면 검색창에 포커스를 준다.
  useEffect(() => {
    if (isOpen && searchable) searchRef.current?.focus();
  }, [isOpen, searchable]);

  // 키보드로 이동한 항목이 보이도록 스크롤한다.
  useEffect(() => {
    if (!isOpen || activeIndex < 0 || !shouldScrollRef.current) return;
    shouldScrollRef.current = false;
    const el = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [isOpen, activeIndex]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isOpen) {
      // Enter/Space는 버튼 기본 동작(click)으로 열리게 두고, 방향키만 직접 처리한다.
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        shouldScrollRef.current = true;
        setActiveIndex((i) => Math.min(i + 1, items.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        shouldScrollRef.current = true;
        setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Home":
        e.preventDefault();
        shouldScrollRef.current = true;
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        shouldScrollRef.current = true;
        setActiveIndex(items.length - 1);
        break;
      case "Enter": {
        e.preventDefault();
        const item = items[activeIndex];
        if (item) select(item);
        break;
      }
      case " ":
        // 검색창에서는 공백 입력을 허용한다.
        if (!searchable) {
          e.preventDefault();
          spaceHandledRef.current = true;
          const item = items[activeIndex];
          if (item) select(item);
        }
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  const activeId =
    isOpen && activeIndex >= 0 && items[activeIndex]
      ? `${listboxId}-${activeIndex}`
      : undefined;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={`${ariaLabel}: ${triggerLabel}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={searchable ? undefined : activeId}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={handleKeyDown}
        onKeyUp={(e) => {
          // Space 선택은 keydown에서 끝났으므로 keyup의 버튼 click을 막는다.
          if (e.key === " " && spaceHandledRef.current) {
            e.preventDefault();
            spaceHandledRef.current = false;
          }
        }}
        className={`flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border bg-white px-3 text-left text-[13px] outline-none transition-colors dark:text-gray-200 ${
          isOpen
            ? "border-yellow-600"
            : "border-gray-300 hover:border-gray-400 focus-visible:border-yellow-600"
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className={`truncate ${selected ? "text-gray-900 dark:text-white" : "text-gray-600 dark:text-gray-300"}`}
          >
            {triggerLabel}
          </span>
          {selected?.badge}
        </span>
        <Chevron
          direction={isOpen ? "up" : "down"}
          aria-hidden
          className="h-3 w-3 shrink-0 text-gray-500 transition-transform"
        />
      </button>

      {isOpen && (
        <div
          className={`absolute top-full left-0 z-30 mt-1 w-full min-w-[160px] overflow-hidden rounded-[10px] border border-gray-200 bg-white shadow-[var(--shadow-new)] dark:border-gray-700 ${menuClassName}`}
        >
          {searchable && (
            <div className="border-b border-gray-200 p-2 dark:border-gray-700">
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder ?? t("searchPlaceholder")}
                aria-label={t("searchLabel", { label: ariaLabel })}
                role="combobox"
                aria-expanded
                aria-controls={listboxId}
                aria-activedescendant={activeId}
                aria-autocomplete="list"
                className="h-8 w-full rounded-[6px] border border-gray-200 bg-white px-2.5 text-[13px] text-gray-900 outline-none placeholder:text-gray-400 focus:border-yellow-600 dark:border-gray-700 dark:text-white"
              />
            </div>
          )}

          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            className="max-h-[260px] overflow-y-auto p-1 [scrollbar-color:var(--color-gray-300)_transparent] [scrollbar-width:thin]"
          >
            {items.map((item, index) => {
              const isSelected = item.value === value;
              const isActive = index === activeIndex;
              return (
                <li
                  key={item.value ?? "__all__"}
                  id={`${listboxId}-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  // 마우스로 누를 때 트리거 포커스를 잃지 않도록 기본 동작을 막는다.
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => select(item)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-[13px] transition-colors ${
                    isSelected
                      ? "bg-yellow-100 font-semibold text-gray-900 dark:text-white"
                      : isActive
                        ? "bg-gray-100 text-gray-900 dark:text-white"
                        : "text-gray-700 dark:text-gray-300"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate">{item.label}</span>
                    {item.badge}
                  </span>
                  {isSelected && (
                    <svg
                      aria-hidden
                      viewBox="0 0 16 16"
                      className="h-3.5 w-3.5 shrink-0 text-yellow-600"
                      fill="none"
                    >
                      <path
                        d="M3 8.5L6.5 12L13 4.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </li>
              );
            })}
          </ul>
          {items.length === 0 && (
            <p className="px-2.5 pb-3 pt-2 text-center text-[12px] text-gray-400">
              {t("empty")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

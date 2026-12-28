"use client";

import { useEffect, useRef, useState } from "react";

import { Chevron } from "@repo/ui";

interface FilterDropdownProps<T extends string | number> {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  // 무엇을 고르는 필터인지 (스크린 리더용)
  label: string;
}

// 목록 필터용 알약 모양 드롭다운 — 정렬 드롭다운(ProjectSortSelect)과 높이·글자 크기를 맞춘다.
export default function FilterDropdown<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: FilterDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedLabel = options.find((option) => option.value === value)?.label;

  useEffect(() => {
    if (!isOpen) return;

    const close = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`${label}: ${selectedLabel}`}
        className="flex h-[40px] w-[120px] cursor-pointer items-center justify-between rounded-[32px] border border-gray-300 bg-white pr-3 pl-4 text-[15px] font-medium whitespace-nowrap text-gray-600 transition-colors hover:border-gray-400"
      >
        {selectedLabel}
        <Chevron
          direction={isOpen ? "up" : "down"}
          className="h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200"
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute top-[calc(100%+6px)] left-0 z-20 w-full overflow-hidden rounded-[16px] border border-gray-100 bg-white shadow-new"
        >
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full cursor-pointer px-4 py-2.5 text-left text-[15px] whitespace-nowrap transition-colors hover:bg-yellow-50 ${
                    selected ? "font-semibold text-gray-900" : "text-gray-600"
                  }`}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

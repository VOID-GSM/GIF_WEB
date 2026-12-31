"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  CATEGORY_ORDER,
  type RetrospectiveCategory,
  type RetrospectiveVisibility,
} from "@/entities/retrospective";
import CustomSelect from "@/shared/ui/CustomSelect";

interface RetrospectiveMetaFieldsProps {
  category: RetrospectiveCategory;
  onCategoryChange: (category: RetrospectiveCategory) => void;
  visibility: RetrospectiveVisibility;
  onVisibilityChange: (visibility: RetrospectiveVisibility) => void;
  title: string;
  onTitleChange: (title: string) => void;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
}

export default function RetrospectiveMetaFields({
  category,
  onCategoryChange,
  visibility,
  onVisibilityChange,
  title,
  onTitleChange,
  tags,
  onTagsChange,
}: RetrospectiveMetaFieldsProps) {
  const t = useTranslations("retrospective.meta");
  const isPublic = visibility === "PUBLIC";
  const tc = useTranslations("retrospective.category");
  const categoryOptions = CATEGORY_ORDER.map((value) => ({
    value,
    label: tc(value),
  }));

  const addTag = (value: string) => {
    const tag = value.trim().replace(/^#/, "");
    if (!tag || tags.includes(tag) || tags.length >= 5) return;
    onTagsChange([...tags, tag]);
  };

  // 드래그로 태그 순서 바꾸기
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const resetDrag = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  const moveTag = (from: number, to: number) => {
    if (from === to) return;
    const next = [...tags];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onTagsChange(next);
  };

  const handleTagKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합 중에 누른 Enter는 무시한다 (마지막 글자가 남거나 태그가 두 번 생김)
    if (event.nativeEvent.isComposing) return;
    if (event.key !== "Enter" && event.key !== ",") return;
    event.preventDefault();
    addTag(event.currentTarget.value);
    event.currentTarget.value = "";
  };

  const handleTagBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    addTag(event.currentTarget.value);
    event.currentTarget.value = "";
  };

  return (
    <>
      <div className="flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="retrospective-category"
            className="mb-1 block text-[12px] font-medium text-gray-500"
          >
            {t("category")}
          </label>
          <CustomSelect
            id="retrospective-category"
            value={category}
            options={categoryOptions}
            onChange={onCategoryChange}
            ariaLabel={t("category")}
          />
        </div>

        {/* 공개 범위 */}
        <div className="w-[132px] shrink-0">
          <span className="mb-1 block text-[12px] font-medium text-gray-500">
            {t("visibility")}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={isPublic}
            aria-label={t("visibilityToggle")}
            onClick={() => onVisibilityChange(isPublic ? "PRIVATE" : "PUBLIC")}
            className="flex w-full cursor-pointer items-center gap-2 rounded-[10px] border border-gray-200 bg-white px-3 py-2 text-[13px] font-medium text-gray-700 transition-all duration-150 hover:border-gray-300 active:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
          >
            <span
              aria-hidden="true"
              className={`relative h-[18px] w-[32px] rounded-full transition-colors duration-200 ${
                isPublic ? "bg-yellow-600" : "bg-gray-300"
              }`}
            >
              <span
                className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white transition-all duration-200 ease-out ${
                  isPublic ? "left-[16px]" : "left-[2px]"
                }`}
              />
            </span>
            {isPublic ? t("public") : t("private")}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="retrospective-title" className="sr-only">
          {t("title")}
        </label>
        <input
          id="retrospective-title"
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={t("titlePlaceholder")}
          className="w-full rounded-[10px] border border-gray-200 bg-white px-4 py-3 text-[15px] font-semibold text-black outline-none transition-colors placeholder:font-medium placeholder:text-gray-400 focus:border-yellow-600"
        />
      </div>

      <div>
        <label
          htmlFor="retrospective-tags"
          className="mb-1 block text-[12px] font-medium text-gray-500"
        >
          {t("tags")}
        </label>
        <div className="flex min-h-[44px] flex-wrap items-center gap-1.5 rounded-[10px] border border-gray-200 bg-white px-3 py-2 transition-colors focus-within:border-yellow-600">
          {tags.map((tag, index) => (
            // 드롭 대상은 칩 전체, 드래그 손잡이는 태그 글자만.
            // × 버튼이 draggable 요소 안에 있으면 누르는 순간 칩이 잡혀서 삭제가 잘 안 되므로 형제로 뺀다.
            <span
              key={tag}
              onDragOver={(event) => {
                if (dragIndex === null) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                if (overIndex !== index) setOverIndex(index);
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragIndex !== null) moveTag(dragIndex, index);
                resetDrag();
              }}
              className={`flex items-center rounded-full bg-yellow-50 text-[12px] font-medium text-gray-900 transition-all duration-150 select-none ${
                dragIndex === index ? "opacity-40" : ""
              } ${
                overIndex === index && dragIndex !== index
                  ? "ring-2 ring-yellow-600"
                  : ""
              }`}
            >
              <span
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData(
                    "application/x-retrospective-tag",
                    tag,
                  );
                  // 끌 때 보이는 이미지는 글자만이 아니라 칩 전체로
                  const chip = event.currentTarget.parentElement;
                  if (chip) event.dataTransfer.setDragImage(chip, 12, 12);
                  setDragIndex(index);
                }}
                onDragEnd={resetDrag}
                className="cursor-grab py-1 pl-2.5 pr-0.5 active:cursor-grabbing"
              >
                #{tag}
              </span>
              <button
                type="button"
                onClick={() =>
                  onTagsChange(tags.filter((item) => item !== tag))
                }
                aria-label={t("removeTag", { tag })}
                className="mr-0.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[14px] leading-none text-gray-500 transition-colors hover:bg-yellow-100 hover:text-gray-900"
              >
                ×
              </button>
            </span>
          ))}
          <input
            id="retrospective-tags"
            type="text"
            onKeyDown={handleTagKeyDown}
            onBlur={handleTagBlur}
            placeholder={tags.length ? t("addTag") : t("tagPlaceholder")}
            className="min-w-[140px] flex-1 bg-transparent py-1 text-[13px] font-medium text-black outline-none placeholder:text-gray-400"
          />
        </div>
        <p className="mt-1 text-[11px] text-gray-400">
          {t("tagLimit")}
        </p>
      </div>
    </>
  );
}

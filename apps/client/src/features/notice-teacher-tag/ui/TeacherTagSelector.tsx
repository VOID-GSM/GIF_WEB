"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Close } from "@repo/ui";

import { useGetNoticeTeachers } from "@/entities/notice";
import type { NoticeTeacher } from "@/entities/notice";

export const MAX_TAGGED_TEACHERS = 20;

type TagOption = { kind: "all" } | { kind: "teacher"; teacher: NoticeTeacher };

interface TeacherTagSelectorProps {
  selectedTeachers: NoticeTeacher[];
  onChange: (teachers: NoticeTeacher[]) => void;
  isAllTagged: boolean;
  onAllTaggedChange: (isAllTagged: boolean) => void;
}

const normalize = (value: string) => value.replace(/\s/g, "");

// 관리자 앱의 같은 컴포넌트(apps/admin/src/features/notice-teacher-tag)를 학생회 공지 작성용으로 옮겼다.
// 공지에 선생님을 태그한다. 목록을 항상 펼쳐 두면 공지 대상(팀 목록)과 겹쳐
// 화면이 복잡해지므로, 선택한 선생님은 칩으로 보여 주고 검색창에 포커스했을 때만 목록을 띄운다.
// 드롭다운 맨 위의 "선생님 전체"를 고르면 개별 선택 대신 전체 태그가 된다
// (서버는 전체 태그와 개별 태그를 함께 보내면 400이므로 둘 중 하나만 유지한다).
export default function TeacherTagSelector({
  selectedTeachers,
  onChange,
  isAllTagged,
  onAllTaggedChange,
}: TeacherTagSelectorProps) {
  const t = useTranslations("notice.teacherTag");
  const allTeachersLabel = t("allTeachers");
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  // 검색창을 처음 열 때 목록을 불러온다.
  const [hasOpened, setHasOpened] = useState(false);
  const {
    data: teachers,
    isPending,
    isError,
  } = useGetNoticeTeachers(hasOpened);

  const selectedIds = useMemo(
    () => new Set(selectedTeachers.map((teacher) => teacher.userId)),
    [selectedTeachers],
  );
  const isFull = selectedTeachers.length >= MAX_TAGGED_TEACHERS;

  const keyword = normalize(query.trim());

  const filteredTeachers = useMemo(() => {
    if (!teachers) return [];
    if (!keyword) return teachers;
    return teachers.filter((teacher) =>
      normalize(teacher.name).includes(keyword),
    );
  }, [teachers, keyword]);

  // "선생님 전체"는 검색어가 없거나 "전체"·"선생님" 등으로 검색했을 때만 보인다.
  const showAllOption =
    !keyword || normalize(allTeachersLabel).includes(keyword);

  const options: TagOption[] = useMemo(
    () => [
      ...(showAllOption ? [{ kind: "all" } as const] : []),
      ...filteredTeachers.map(
        (teacher) => ({ kind: "teacher", teacher }) as const,
      ),
    ],
    [showAllOption, filteredTeachers],
  );

  const open = () => {
    setIsOpen(true);
    setHasOpened(true);
  };

  const resetQuery = () => {
    setQuery("");
    setActiveIndex(0);
  };

  const tagAll = () => {
    onChange([]);
    onAllTaggedChange(true);
    resetQuery();
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const toggleTeacher = (teacher: NoticeTeacher) => {
    if (selectedIds.has(teacher.userId)) {
      onChange(
        selectedTeachers.filter((tagged) => tagged.userId !== teacher.userId),
      );
      return;
    }
    if (isFull) return;
    onChange([...selectedTeachers, teacher]);
    resetQuery();
  };

  const selectOption = (option: TagOption) => {
    if (option.kind === "all") tagAll();
    else toggleTeacher(option.teacher);
  };

  const removeTeacher = (userId: number) =>
    onChange(selectedTeachers.filter((tagged) => tagged.userId !== userId));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      // 닫혀 있었다면 열기만 해서 첫 항목(@선생님 전체)에 머물게 한다.
      if (!isOpen) {
        open();
        return;
      }
      setActiveIndex((i) => Math.max(0, Math.min(i + 1, options.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const option = options[activeIndex];
      if (isOpen && option) selectOption(option);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    } else if (e.key === "Backspace" && !query && selectedTeachers.length) {
      onChange(selectedTeachers.slice(0, -1));
    }
  };

  // 전체 태그 상태 — 검색창 대신 "@선생님 전체" 칩 하나만 보여 준다.
  if (isAllTagged) {
    return (
      <div className="flex min-h-11 flex-wrap items-center gap-2 rounded-[10px] border border-yellow-600 bg-white px-2.5 py-2">
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-yellow-50 py-1 pr-1.5 pl-2.5 text-[12px] font-semibold text-yellow-700">
          @{allTeachersLabel}
          <button
            type="button"
            aria-label={t("removeAll")}
            onClick={() => onAllTaggedChange(false)}
            className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-yellow-700/60 transition-colors hover:bg-yellow-100 hover:text-yellow-700"
          >
            <Close className="h-2 w-2" />
          </button>
        </span>
        <span className="text-[12px] text-gray-400">
          {t("allNotified")}
        </span>
      </div>
    );
  }

  const isActive = (index: number) => index === activeIndex;

  return (
    <div className="flex flex-col gap-2">
      {/* 입력 영역 — 선택한 선생님 칩과 검색창을 한 박스에 둔다 */}
      <div className="relative">
        <div
          onClick={() => inputRef.current?.focus()}
          className={`flex min-h-11 cursor-text flex-wrap items-center gap-1.5 rounded-[10px] border bg-white px-2.5 py-2 transition-colors ${
            isOpen ? "border-yellow-600" : "border-gray-200"
          }`}
        >
          {selectedTeachers.map((teacher) => (
            <span
              key={teacher.userId}
              className="flex shrink-0 items-center gap-1 rounded-full bg-gray-100 py-1 pr-1.5 pl-2.5 text-[12px] font-medium text-gray-700"
            >
              @{teacher.name}
              <button
                type="button"
                aria-label={t("removeTeacher", { name: teacher.name })}
                onClick={(e) => {
                  e.stopPropagation();
                  removeTeacher(teacher.userId);
                }}
                className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700"
              >
                <Close className="h-2 w-2" />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
              if (!isOpen) open();
            }}
            onFocus={open}
            onBlur={() => setIsOpen(false)}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedTeachers.length === 0 ? t("placeholder") : ""
            }
            className="h-7 min-w-[120px] flex-1 bg-transparent px-1 text-[13px] text-gray-700 outline-none placeholder:text-gray-400"
          />
        </div>

        {/* 드롭다운 */}
        {isOpen && (
          <ul
            id={listboxId}
            role="listbox"
            aria-multiselectable
            // 항목을 누를 때 검색창 포커스가 빠지며 목록이 닫히지 않도록 막는다.
            onMouseDown={(e) => e.preventDefault()}
            className="absolute top-full right-0 left-0 z-20 mt-1 max-h-[240px] overflow-y-auto rounded-[10px] border border-gray-200 bg-white p-1.5 shadow-lg"
          >
            {/* 전체 태그 — 목록 로딩과 무관하게 항상 맨 위에 둔다 */}
            {showAllOption && (
              <>
                <li
                  role="option"
                  aria-selected={false}
                  onMouseEnter={() => setActiveIndex(0)}
                  onClick={tagAll}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-[8px] px-3 py-2 transition-colors ${
                    isActive(0) ? "bg-yellow-50" : ""
                  }`}
                >
                  <span className="text-[13px] font-semibold text-gray-800">
                    @{allTeachersLabel}
                  </span>
                  <span className="shrink-0 text-[11px] text-gray-400">
                    {t("allOptionHint")}
                  </span>
                </li>
                <li
                  role="separator"
                  aria-hidden
                  className="mx-2 my-1 h-px bg-gray-100"
                />
              </>
            )}

            {isPending ? (
              <li className="py-6 text-center text-[13px] text-gray-400">
                {t("loading")}
              </li>
            ) : isError ? (
              <li className="py-6 text-center text-[13px] text-red-500">
                {t("loadError")}
              </li>
            ) : filteredTeachers.length === 0 ? (
              <li className="py-6 text-center text-[13px] text-gray-400">
                {query.trim()
                  ? t("noMatch", { query: query.trim() })
                  : t("empty")}
              </li>
            ) : (
              filteredTeachers.map((teacher, i) => {
                const index = showAllOption ? i + 1 : i;
                const isSelected = selectedIds.has(teacher.userId);
                const isDisabled = !isSelected && isFull;
                return (
                  <li
                    key={teacher.userId}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={isDisabled}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => !isDisabled && toggleTeacher(teacher)}
                    className={`flex items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-[13px] transition-colors ${
                      isDisabled
                        ? "cursor-not-allowed text-gray-300"
                        : "cursor-pointer text-gray-800"
                    } ${isActive(index) && !isDisabled ? "bg-gray-100" : ""}`}
                  >
                    <span className="truncate font-medium">{teacher.name}</span>
                    {isSelected && (
                      <span className="shrink-0 text-[12px] font-semibold text-yellow-700">
                        ✓
                      </span>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>

      {isFull && (
        <p className="text-[12px] text-gray-400">
          {t("maxReached", { max: MAX_TAGGED_TEACHERS })}
        </p>
      )}
    </div>
  );
}

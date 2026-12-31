"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useNoticeImages } from "@repo/lib";
import {
  Chevron,
  Input,
  Markdown,
  NoticeImageField,
  NoticeImages,
  Textarea,
} from "@repo/ui";

import { usePostNotice } from "@/entities/notice";
import type { NoticeTeacher } from "@/entities/notice";
import { GRADES, useGetFilteredProjects } from "@/entities/project";
import type { Grade } from "@/entities/project";
import { useGetCurrentUser } from "@/entities/user";
import {
  MAX_TAGGED_TEACHERS,
  TeacherTagSelector,
} from "@/features/notice-teacher-tag";
import {
  applyToolbarItem,
  EditorToolbar,
  type ToolbarItem,
} from "@/shared/ui/markdown-toolbar";

const MAX_TITLE_LENGTH = 100;
const MAX_CONTENT_LENGTH = 2000;

// 학생회 공지 작성 — 관리자 앱의 공지 작성(apps/admin/src/views/notice/ui/NoticeCreateView)과
// 같은 범위·검증·요청 본문을 쓴다 (GIF_SERVER#321).
//
// 공지 대상은 전체·학년·팀·선생님·없음 중 하나만 고른다. 학년과 팀을 함께 지정하면
// "1학년 전체 + 특정 팀"처럼 범위가 겹치는 공지가 만들어지기 때문이다.
// 선생님(teacherOnly)은 학생에게 보이지 않으며, 서버도 학년·팀과 함께 지정하면 400이다.
// 없음(NONE)은 학년·팀 없이 태그한 선생님에게만 알림이 가고(디스코드도 선생님 역할만 멘션),
// 사이트에서는 학생도 볼 수 있는 일반 공지다. 서버에는 전체(ALL)와 같은 값으로 전달되므로,
// 전체에서 선생님을 태그해도 학생 멘션 없이 선생님만 멘션된다(GIF_SERVER#312).
const TARGET_MODES = ["ALL", "GRADE", "TEAM", "TEACHER", "NONE"] as const;
type TargetMode = (typeof TARGET_MODES)[number];

const segmentClassName = (isActive: boolean) =>
  `h-9 cursor-pointer rounded-[10px] border text-[13px] font-medium transition-colors ${
    isActive
      ? "border-yellow-600 bg-yellow-50 text-gray-900"
      : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
  }`;

const pillClassName = (isActive: boolean) =>
  `cursor-pointer rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors ${
    isActive ? "bg-yellow-600 text-gray-900" : "text-gray-400 hover:text-gray-600"
  }`;

const counterClassName = (isFull: boolean) =>
  `text-[11px] font-medium ${isFull ? "text-red-500" : "text-gray-400"}`;

export default function NoticeCreateView() {
  const t = useTranslations("notice.create");
  const router = useRouter();

  // 학생회만 공지를 쓸 수 있다. 내 정보가 오기 전에는 판단하지 않는다.
  const { data: me, isPending: isMePending } = useGetCurrentUser();
  const isStudentCouncil = me?.studentCouncil === true;
  const isForbidden = !isMePending && !isStudentCouncil;

  useEffect(() => {
    if (isForbidden) router.replace("/notice");
  }, [isForbidden, router]);

  if (!isStudentCouncil) {
    return (
      <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh w-full items-center justify-center bg-background px-4 py-8">
        <p className="text-[13px] font-medium text-gray-400">{t("loading")}</p>
      </div>
    );
  }

  // 권한이 확인된 뒤에만 폼을 그려, 팀·선생님 목록 요청이 학생회에게서만 나가게 한다.
  return <NoticeCreateForm />;
}

function NoticeCreateForm() {
  const t = useTranslations("notice.create");
  const tList = useTranslations("notice.list");
  const router = useRouter();
  const { mutate, isPending } = usePostNotice();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const { images, imageUrls, isUploading, addImages, removeImage } =
    useNoticeImages();

  const [targetMode, setTargetMode] = useState<TargetMode>("ALL");
  const [selectedGrades, setSelectedGrades] = useState<number[]>([]);
  const [selectedProjectIds, setSelectedProjectIds] = useState<number[]>([]);
  const [activeGrade, setActiveGrade] = useState<Grade>(GRADES[0]);
  const [taggedTeachers, setTaggedTeachers] = useState<NoticeTeacher[]>([]);
  const [isAllTeachersTagged, setIsAllTeachersTagged] = useState(false);

  // 팀 선택 목록은 팀 지정 모드일 때만 불러온다.
  const { data: projects, isPending: isProjectsPending } =
    useGetFilteredProjects(activeGrade, targetMode === "TEAM");

  const toggleGrade = (grade: number) =>
    setSelectedGrades((prev) =>
      prev.includes(grade) ? prev.filter((g) => g !== grade) : [...prev, grade],
    );

  const toggleProject = (projectId: number) =>
    setSelectedProjectIds((prev) =>
      prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId],
    );

  // 모드를 바꾸면 이전 모드에서 고른 대상은 전송되지 않으므로 함께 비운다.
  const handleTargetModeChange = (mode: TargetMode) => {
    setTargetMode(mode);
    setSelectedGrades([]);
    setSelectedProjectIds([]);
  };

  const handleToolbarItem = (item: ToolbarItem) => {
    // 공지 이미지는 본문에 넣지 않고 따로 첨부한다. 등록 중에는 input이 비활성화되어 열리지 않는다.
    if (item.key === "image") {
      imageInputRef.current?.click();
      return;
    }

    const textarea = contentRef.current;
    if (!textarea) return;

    const result = applyToolbarItem(
      content,
      { start: textarea.selectionStart, end: textarea.selectionEnd },
      item,
    );
    if (!result) return;

    // 공지는 글자 수 제한이 있어, 넘치면 잘리지 않도록 아예 넣지 않고 안내한다.
    if (result.next.length > MAX_CONTENT_LENGTH) {
      toast.info(t("maxLengthExceeded"));
      return;
    }

    setContent(result.next);

    // 값 반영 후 커서를 되돌려 놓는다
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(result.cursor, result.cursor);
    });
  };

  const handleSubmit = () => {
    if (isPending || isUploading) return;

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle || !trimmedContent) {
      toast.error(t("error.emptyFields"));
      return;
    }

    if (targetMode === "GRADE" && selectedGrades.length === 0) {
      toast.error(t("error.noGrade"));
      return;
    }

    if (targetMode === "TEAM" && selectedProjectIds.length === 0) {
      toast.error(t("error.noTeam"));
      return;
    }

    // 대상을 끄고 선생님도 태그하지 않으면 전체 공지와 같아지므로 막는다.
    if (
      targetMode === "NONE" &&
      !isAllTeachersTagged &&
      taggedTeachers.length === 0
    ) {
      toast.error(t("error.noTeacherTag"));
      return;
    }

    mutate(
      {
        title: trimmedTitle,
        content: trimmedContent,
        teacherOnly: targetMode === "TEACHER",
        targetGrades: targetMode === "GRADE" ? selectedGrades : [],
        targetProjectIds: targetMode === "TEAM" ? selectedProjectIds : [],
        // 전체 태그와 개별 태그는 함께 보내면 400이므로 전체 태그일 때는 개별 ID를 비운다.
        taggedTeacherIds: isAllTeachersTagged
          ? []
          : taggedTeachers.map((teacher) => teacher.userId),
        tagAllTeachers: isAllTeachersTagged,
        imageUrls,
      },
      {
        onSuccess: (noticeId) => router.push(`/notice/${noticeId}`),
      },
    );
  };

  const isTeacherOnly = targetMode === "TEACHER";
  const isTeacherTagged = isAllTeachersTagged || taggedTeachers.length > 0;

  // 선생님 태그 입력 — 선생님 전용 공지에서는 "받는 선생님"으로, 그 외에는 "선생님 태그"로 쓴다.
  const teacherTagField = (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-[13px] font-medium text-gray-700">
            {isTeacherOnly ? t("teacherRecipients") : t("teacherTag")}
          </span>
          <span className="rounded-full bg-gray-100 px-1.5 py-px text-[10px] font-medium text-gray-500">
            {t("optional")}
          </span>
        </div>
        {!isAllTeachersTagged && taggedTeachers.length > 0 && (
          <span className="text-[11px] font-medium text-gray-400">
            {taggedTeachers.length}/{MAX_TAGGED_TEACHERS}
          </span>
        )}
      </div>
      <p className="text-[12px] text-gray-400">
        {isTeacherOnly
          ? t("teacherHint.teacherOnly")
          : targetMode === "NONE"
            ? t("teacherHint.none")
            : t("teacherHint.default")}
      </p>
      <TeacherTagSelector
        selectedTeachers={taggedTeachers}
        onChange={setTaggedTeachers}
        isAllTagged={isAllTeachersTagged}
        onAllTaggedChange={setIsAllTeachersTagged}
      />
    </div>
  );

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] md:min-h-dvh w-full items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-[600px]">
        {/* 상단 이동 */}
        <button
          type="button"
          onClick={() => router.push("/notice")}
          className="group -ml-1 flex cursor-pointer items-center gap-1 text-[13px] font-medium text-gray-400 transition-colors hover:text-gray-600"
        >
          <Chevron
            direction="left"
            className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
          />
          {tList("title")}
        </button>

        {/* 헤더 */}
        <div className="mt-2.5 border-b border-gray-200 pb-4">
          <h1 className="text-[19px] font-semibold tracking-[-0.3px] text-gray-900">
            {t("title")}
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-gray-500">
            {t("description")}
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          {/* 제목 */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-gray-700">
                {t("titleLabel")}
              </span>
              <span className={counterClassName(title.length >= MAX_TITLE_LENGTH)}>
                {title.length}/{MAX_TITLE_LENGTH}
              </span>
            </div>
            <Input
              title={t("titlePlaceholder")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={MAX_TITLE_LENGTH}
              textClassName="text-[13px] text-gray-700"
            />
          </div>

          {/* 내용 */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-pressed={!isPreview}
                  onClick={() => setIsPreview(false)}
                  className={pillClassName(!isPreview)}
                >
                  {t("tabWrite")}
                </button>
                <button
                  type="button"
                  aria-pressed={isPreview}
                  onClick={() => setIsPreview(true)}
                  className={pillClassName(isPreview)}
                >
                  {t("tabPreview")}
                </button>
              </div>
              <span
                className={counterClassName(
                  content.length >= MAX_CONTENT_LENGTH,
                )}
              >
                {content.length}/{MAX_CONTENT_LENGTH}
              </span>
            </div>
            {isPreview ? (
              <div className="h-[200px] overflow-y-auto rounded-[10px] border border-gray-200 bg-white px-[16px] py-[13px]">
                {content.trim() || imageUrls.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    <Markdown content={content} />
                    <NoticeImages imageUrls={imageUrls} />
                  </div>
                ) : (
                  <p className="text-[13px] text-gray-400">
                    {t("emptyPreview")}
                  </p>
                )}
              </div>
            ) : (
              <>
                <EditorToolbar
                  onItemClick={handleToolbarItem}
                  imageEnabled
                  imageBusy={isPending}
                />
                <Textarea
                  ref={contentRef}
                  title={t("contentPlaceholder")}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={8}
                  maxLength={MAX_CONTENT_LENGTH}
                  textClassName="text-[13px] leading-relaxed text-gray-700"
                  className="h-[200px]"
                />
              </>
            )}
          </div>

          {/* 이미지 */}
          <NoticeImageField
            images={images}
            onAdd={addImages}
            onRemove={removeImage}
            inputRef={imageInputRef}
            disabled={isPending}
          />
        </div>

        {/* 공지 설정 — 본문과 구분해 받는 대상과 선생님 태그를 묶는다 */}
        <div className="mt-6 flex flex-col gap-5 border-t border-gray-200 pt-5">
          {/* 공지 대상 — 하위 학년·팀 선택까지 한 묶음 */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-gray-700">
                {t("targetLabel")}
              </span>
              <div className="flex items-center gap-1.5">
                {TARGET_MODES.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={targetMode === mode}
                    onClick={() => handleTargetModeChange(mode)}
                    className={`flex-1 ${segmentClassName(targetMode === mode)}`}
                  >
                    {t(`mode.${mode}.label`)}
                  </button>
                ))}
              </div>
              <p className="text-[12px] text-gray-400">
                {t(`mode.${targetMode}.description`)}
              </p>
              {/* 서버가 전체와 없음을 구분하지 못해, 전체에서 선생님을 태그하면 학생은 멘션되지 않는다 */}
              {targetMode === "ALL" && isTeacherTagged && (
                <p className="text-[12px] font-medium text-yellow-700">
                  {t("allTagWarning")}
                </p>
              )}
            </div>

            {/* 학년 지정 */}
            {targetMode === "GRADE" && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-gray-700">
                  {t("gradeSelect")}
                </span>
                <div className="flex items-center gap-1.5">
                  {GRADES.map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      aria-pressed={selectedGrades.includes(grade)}
                      onClick={() => toggleGrade(grade)}
                      className={`px-4 ${segmentClassName(selectedGrades.includes(grade))}`}
                    >
                      {t("grade", { grade })}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 팀 지정 */}
            {targetMode === "TEAM" && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-gray-700">
                    {t("teamSelect")}
                  </span>
                  <span className="text-[11px] font-medium text-gray-400">
                    {t("selectedCount", { count: selectedProjectIds.length })}
                  </span>
                </div>

                {/* 학년별 팀 목록 전환 */}
                <div className="flex items-center gap-1">
                  {GRADES.map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      aria-pressed={activeGrade === grade}
                      onClick={() => setActiveGrade(grade)}
                      className={pillClassName(activeGrade === grade)}
                    >
                      {t("grade", { grade })}
                    </button>
                  ))}
                </div>

                <div className="max-h-[220px] overflow-y-auto rounded-[10px] border border-gray-200 bg-white p-1.5">
                  {isProjectsPending ? (
                    <p className="py-8 text-center text-[13px] font-medium text-gray-400">
                      {t("loading")}
                    </p>
                  ) : !projects || projects.length === 0 ? (
                    <p className="py-8 text-center text-[13px] font-medium text-gray-400">
                      {t("noTeams", { grade: activeGrade })}
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-1">
                      {projects.map((project) => {
                        const isSelected = selectedProjectIds.includes(
                          project.id,
                        );
                        return (
                          <li key={project.id}>
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => toggleProject(project.id)}
                              className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-left transition-colors ${
                                isSelected ? "bg-yellow-50" : "hover:bg-gray-100"
                              }`}
                            >
                              <div className="flex min-w-0 flex-col">
                                <span className="truncate text-[13px] font-medium text-gray-800">
                                  {project.teamName}
                                </span>
                                <span className="truncate text-[11px] text-gray-400">
                                  {project.name}
                                </span>
                              </div>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                                  isSelected
                                    ? "border-yellow-600 text-yellow-700"
                                    : "border-gray-200 text-gray-400"
                                }`}
                              >
                                {isSelected ? t("teamSelected") : t("select")}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* 선생님 지정 — 받는 선생님을 태그 선택기로 고른다 */}
            {isTeacherOnly && teacherTagField}
          </div>

          {/* 학생 대상 공지에서는 선생님 태그가 대상과 별개인 선택 항목이다 */}
          {!isTeacherOnly && teacherTagField}
        </div>

        {/* 액션 */}
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => router.push("/notice")}
            className="h-10 cursor-pointer rounded-[10px] px-4 text-[13px] font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-800"
          >
            {t("cancel")}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isPending || isUploading}
            className="h-10 cursor-pointer rounded-[10px] bg-yellow-600 px-5 text-[13px] font-semibold text-gray-900 transition-all hover:bg-yellow-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 disabled:active:scale-100"
          >
            {isUploading
              ? t("uploadingImages")
              : isPending
                ? t("submitting")
                : t("submit")}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useTranslations } from "next-intl";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";

import { FileUpload, ProjectLogo, stripInvisibleChars } from "@repo/ui";

import { useGetMe } from "@/entities/auth";
import {
  useUpdateProject,
  useUpdateProjectDescription,
  type ProjectDetail,
  type UserSearchResult,
} from "@/entities/project";
import { MemberSearchInput } from "@/features/member-search/ui/MemberSearchInput";

const MAX_NAME_LENGTH = 20;
const MAX_DESCRIPTION_LENGTH = 500;

interface ProjectEditFormProps {
  project: ProjectDetail;
  onDone: () => void;
  onCancel: () => void;
}

// 수정 모드 — 생성 페이지와 동일한 레이아웃에 기존 값 prefill, 완료 시 잠금으로 복귀
export default function ProjectEditForm({
  project,
  onDone,
  onCancel,
}: ProjectEditFormProps) {
  const t = useTranslations("project.form");
  const { data: me } = useGetMe();
  const { mutate, isPending } = useUpdateProject(project.id);
  const { mutate: updateDescription, isPending: isDescPending } =
    useUpdateProjectDescription(project.id);

  // 프로젝트명·로고·설명은 팀원 누구나 수정, 팀원 추가·제외는 리더만 가능
  const isLeader = project.members.some(
    (member) => member.userId === me?.id && member.role === "LEADER",
  );

  // 본인(오너)을 제외한 팀원만 편집 대상 — 생성 페이지와 동일하게 학번/이름 표시
  const initialMembers: UserSearchResult[] = project.members
    .filter((member) => member.userId !== me?.id)
    .map((member) => ({
      userId: member.userId,
      name: member.name,
      studentNumber: member.studentNumber,
      // 이미 이 팀에 소속된 팀원
      hasTeam: true,
    }));

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [projectName, setProjectName] = useState(project.name);
  const [members, setMembers] = useState<UserSearchResult[]>(initialMembers);
  // 폼을 열 때의 팀원 ID — 추가·제외 비교 기준. project.members 는 백그라운드 재조회로 바뀔 수 있어
  // 그 값과 비교하면 건드리지 않은 팀원이 추가·제외 목록에 들어간다.
  const [initialMemberIds] = useState(() =>
    initialMembers.map((member) => member.userId),
  );
  const [description, setDescription] = useState(project.description);
  const [errors, setErrors] = useState({
    projectName: false,
    description: false,
  });

  // 한글(IME) 조합 중에는 값을 가공하지 않는다 — 조합 도중 문자열이 바뀌면
  // composition 세션이 끊겨 글자가 누락되거나 자모가 분리될 수 있다.
  const isComposing = useRef(false);

  const applyName = (raw: string) => {
    const value = isComposing.current
      ? raw
      : stripInvisibleChars(raw).slice(0, MAX_NAME_LENGTH);
    setProjectName(value);
    if (value) setErrors((prev) => ({ ...prev, projectName: false }));
  };

  // 미리보기용 로고 — 새로 고른 파일이 있으면 그 이미지를 보여준다.
  const thumbnailUrl = useMemo(
    () => (thumbnail ? URL.createObjectURL(thumbnail) : null),
    [thumbnail],
  );
  useEffect(() => {
    if (!thumbnailUrl) return;
    return () => URL.revokeObjectURL(thumbnailUrl);
  }, [thumbnailUrl]);

  const handleDescriptionChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    // 붙여넣기 등으로 들어온 보이지 않는 제어 문자 제거 — IME 조합 중에는 건드리지 않는다.
    const raw = (e.nativeEvent as InputEvent).isComposing
      ? e.target.value
      : stripInvisibleChars(e.target.value);
    setDescription(raw.slice(0, MAX_DESCRIPTION_LENGTH));
    if (e.target.value.trim())
      setErrors((prev) => ({ ...prev, description: false }));
  };

  const handleSubmit = () => {
    const newErrors = {
      projectName: !projectName.trim(),
      description: !description.trim(),
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    // 실제로 바뀐 값만 보낸다 — 화면을 연 뒤 다른 팀원이 저장한 값을 옛 값으로
    // 덮어쓰지 않고, 서버가 name·description 수신 시 AI 요약을 지우는 것도 막는다.
    const nameChanged = projectName !== project.name;
    const descriptionChanged = description !== project.description;

    // 팀원 추가·제외는 팀장만 — 오너는 항상 제외하고 폼을 열 때의 팀원(initialMemberIds) 기준으로
    // 델타 계산. me 로딩 타이밍과 무관하게 오너가 add/remove 에 섞이지 않도록 방어 → 409 방지
    let addMemberIds: number[] = [];
    let removeMemberIds: number[] = [];
    if (isLeader) {
      const ownerId = me?.id;
      const initialIds = initialMemberIds.filter((id) => id !== ownerId);
      const currentIds = members
        .map((member) => member.userId)
        .filter((id) => id !== ownerId);
      addMemberIds = currentIds.filter((id) => !initialIds.includes(id));
      removeMemberIds = initialIds.filter((id) => !currentIds.includes(id));
    }
    const membersChanged =
      addMemberIds.length > 0 || removeMemberIds.length > 0;

    // 바뀐 게 없으면 요청 없이 잠금으로 복귀
    if (!nameChanged && !descriptionChanged && !thumbnail && !membersChanged) {
      onDone();
      return;
    }

    // 설명만 바뀌었으면 설명 전용 API(PATCH /description) — 팀원 누구나 호출 가능
    if (!nameChanged && !thumbnail && !membersChanged) {
      updateDescription(description, { onSuccess: onDone });
      return;
    }

    mutate(
      {
        name: nameChanged ? projectName : undefined,
        description: descriptionChanged ? description : undefined,
        addMemberIds: membersChanged ? addMemberIds : undefined,
        removeMemberIds: membersChanged ? removeMemberIds : undefined,
        logo: thumbnail ?? undefined,
      },
      { onSuccess: onDone },
    );
  };

  const inputClassName = (hasError: boolean) =>
    `h-12 w-full rounded-[12px] border bg-white px-4 text-[15px] text-gray-900 outline-none transition-colors ${
      hasError
        ? "border-red-500 focus:border-red-500"
        : "border-gray-200 hover:border-gray-300 focus:border-yellow-600"
    }`;

  const isSaving = isPending || isDescPending;
  const previewName = projectName.trim() || project.name;

  const actionButtons = (
    <>
      <button
        type="submit"
        disabled={isSaving}
        className="h-11 flex-1 cursor-pointer rounded-full bg-yellow-600 px-6 text-[14px] font-bold text-gray-900 transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-50 lg:w-full lg:flex-none"
      >
        {isSaving ? t("saving") : t("save")}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="h-11 cursor-pointer rounded-full border border-gray-200 bg-white px-6 text-[14px] font-semibold text-gray-700 transition-colors hover:bg-gray-100 lg:w-full"
      >
        {t("cancel")}
      </button>
    </>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14"
    >
      {/* 입력 — 라벨이 위에 오는 한 줄짜리 흐름 */}
      <div className="flex min-w-0 flex-col gap-8">
        <Field label={t("logo")} hint={t("logoHintSquare")}>
          <div className="flex items-center gap-5">
            <FileUpload
              onChange={setThumbnail}
              initialImageUrl={project.logo || undefined}
              className="h-[112px] w-[112px] rounded-[18px]! border border-gray-200"
            />
            <p className="text-[13px] leading-relaxed break-keep text-gray-500">
              {t("logoDrop")}
            </p>
          </div>
        </Field>

        <Field label={t("name")} htmlFor="project-name">
          <div className="relative">
            <input
              id="project-name"
              type="text"
              value={projectName}
              onChange={(e) => applyName(e.target.value)}
              onCompositionStart={() => {
                isComposing.current = true;
              }}
              onCompositionEnd={(e) => {
                isComposing.current = false;
                applyName(e.currentTarget.value);
              }}
              aria-invalid={errors.projectName}
              className={`${inputClassName(errors.projectName)} pr-16`}
            />
            <span
              className={`pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[12px] font-medium tabular-nums ${
                projectName.length >= MAX_NAME_LENGTH
                  ? "text-red-500"
                  : "text-gray-400"
              }`}
            >
              {projectName.length}/{MAX_NAME_LENGTH}
            </span>
          </div>
          {errors.projectName && (
            <p className="text-[12px] text-red-500">{t("nameRequired")}</p>
          )}
        </Field>

        {/* 팀명은 이미 서류로 제출해서 팀장·팀원 모두 수정 불가 — 입력 칸이 아닌 읽기 전용 텍스트로 보여준다. */}
        <Field label={t("teamName")}>
          <div
            aria-describedby="team-name-locked-reason"
            className="flex h-12 cursor-default items-center justify-between gap-2 rounded-[12px] bg-gray-100 px-4 text-[15px] text-gray-500 select-none"
          >
            <span className="truncate">{project.teamName}</span>
            <LockIcon />
          </div>
          <p id="team-name-locked-reason" className="text-[12px] text-gray-400">
            {t("teamNameLocked")}
          </p>
        </Field>

        <Field label={t("members")}>
          {isLeader ? (
            <MemberSearchInput
              hideLabel
              grade={project.grade}
              owner={
                me
                  ? {
                      userId: me.id,
                      name: me.name,
                      studentNumber: me.studentNumber,
                      hasTeam: true,
                    }
                  : undefined
              }
              value={members}
              onChange={setMembers}
            />
          ) : (
            // 팀원 — 팀원 목록 수정 불가, 읽기 전용으로 표시
            <>
              <ul className="flex flex-wrap gap-1.5">
                {project.members.map((member) => (
                  <li
                    key={member.userId}
                    className="flex h-9 items-center gap-1.5 rounded-full bg-gray-100 px-3.5 text-[13px] font-medium text-gray-700"
                  >
                    <span className="text-gray-400 tabular-nums">
                      {member.studentNumber}
                    </span>
                    {member.name}
                    {member.role === "LEADER" && (
                      <span className="text-[11px] font-bold text-yellow-700">
                        {t("leader")}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <p className="text-[12px] text-gray-400">
                {t("membersLeaderOnly")}
              </p>
            </>
          )}
        </Field>

        <Field label={t("description")} htmlFor="project-description">
          <textarea
            id="project-description"
            value={description}
            onChange={handleDescriptionChange}
            rows={9}
            maxLength={MAX_DESCRIPTION_LENGTH}
            aria-invalid={errors.description}
            className={`w-full resize-y rounded-[12px] border bg-white px-4 py-3 text-[15px] leading-[1.7] text-gray-900 outline-none transition-colors ${
              errors.description
                ? "border-red-500 focus:border-red-500"
                : "border-gray-200 hover:border-gray-300 focus:border-yellow-600"
            }`}
          />
          <div className="flex items-center justify-between">
            {errors.description ? (
              <span className="text-[12px] text-red-500">
                {t("descriptionRequired")}
              </span>
            ) : (
              <span />
            )}
            <span className="text-[12px] font-medium text-gray-400 tabular-nums">
              {description.length}/{MAX_DESCRIPTION_LENGTH}
            </span>
          </div>
        </Field>
      </div>

      {/* 미리보기 + 저장 — 넓은 화면에서는 오른쪽에 붙어 따라온다 */}
      <aside className="hidden lg:sticky lg:top-10 lg:flex lg:flex-col lg:gap-4 lg:self-start">
        <span className="text-[13px] font-semibold text-gray-500">
          {t("preview")}
        </span>
        {/* 목록 카드와 같은 모양 — 로고 + 이름·팀명 */}
        <div className="flex flex-col overflow-hidden rounded-[18px] border border-gray-200 bg-white">
          <div className="aspect-square w-full overflow-hidden bg-gray-50">
            {thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumbnailUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <ProjectLogo
                src={project.logo}
                alt=""
                className="h-full w-full object-cover"
                fallbackClassName="h-full w-full object-contain p-10"
              />
            )}
          </div>
          <div className="flex flex-col gap-0.5 px-4 py-3">
            <span className="truncate text-[15px] font-bold text-gray-900">
              {previewName}
            </span>
            <span className="truncate text-[12px] text-gray-500">
              {project.teamName}
            </span>
          </div>
        </div>
        <div className="mt-2 flex flex-col gap-2">{actionButtons}</div>
      </aside>

      {/* 좁은 화면 — 저장 버튼을 화면 아래에 붙인다 */}
      <div className="sticky bottom-0 z-10 -mx-4 flex gap-2 border-t border-gray-200 bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
        {actionButtons}
      </div>
    </form>
  );
}

interface FieldProps {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: ReactNode;
}

function Field({ label, hint, htmlFor, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <label
          htmlFor={htmlFor}
          className="text-[14px] font-semibold text-gray-900"
        >
          {label}
        </label>
        {hint && <span className="text-[12px] text-gray-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 text-gray-400"
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

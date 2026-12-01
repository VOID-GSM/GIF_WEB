"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type ChangeEvent } from "react";

import {
  FileUpload,
  NameBadge,
  SubmitButton,
  Textarea,
  stripInvisibleChars,
} from "@repo/ui";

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
}

// 수정 모드 — 생성 페이지와 동일한 레이아웃에 기존 값 prefill, 완료 시 잠금으로 복귀
export default function ProjectEditForm({
  project,
  onDone,
}: ProjectEditFormProps) {
  const t = useTranslations("project.form");
  const { data: me } = useGetMe();
  const { mutate, isPending } = useUpdateProject(project.id);
  const { mutate: updateDescription, isPending: isDescPending } =
    useUpdateProjectDescription(project.id);

  // 프로젝트명·로고·설명은 팀원 누구나 수정, 팀원 추가·제외는 리더만 가능
  const isLeader = project.members.some(
    (member) => member.userId === me?.userId && member.role === "LEADER",
  );

  // 본인(오너)을 제외한 팀원만 편집 대상 — 생성 페이지와 동일하게 학번/이름 표시
  const initialMembers: UserSearchResult[] = project.members
    .filter((member) => member.userId !== me?.userId)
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

  const handleDescriptionChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(e.target.value.slice(0, MAX_DESCRIPTION_LENGTH));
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

    // 팀원 추가·제외는 팀장만 — 오너는 항상 제외하고 서버 원본(project.members) 기준으로
    // 델타 계산. me 로딩 타이밍과 무관하게 오너가 add/remove 에 섞이지 않도록 방어 → 409 방지
    let addMemberIds: number[] = [];
    let removeMemberIds: number[] = [];
    if (isLeader) {
      const ownerId = me?.userId;
      const initialIds = project.members
        .map((member) => member.userId)
        .filter((id) => id !== ownerId);
      const currentIds = members
        .map((member) => member.userId)
        .filter((id) => id !== ownerId);
      addMemberIds = currentIds.filter((id) => !initialIds.includes(id));
      removeMemberIds = initialIds.filter((id) => !currentIds.includes(id));
    }
    const membersChanged = addMemberIds.length > 0 || removeMemberIds.length > 0;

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

  // 글자색은 호출부에서 지정한다 — 여기 두면 읽기 전용 입력의 회색과 충돌한다.
  const underlineInput = (hasError: boolean) =>
    `w-full border-b bg-transparent pb-1 text-2xl outline-none transition-colors duration-200 ${
      hasError
        ? "border-red-500 focus:border-red-500"
        : "border-gray-300 focus:border-gray-900"
    }`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      className="flex w-full max-w-[830px] flex-col gap-14"
    >
      <section className="flex flex-col gap-6 sm:flex-row sm:gap-8">
        <div className="mx-auto flex w-[240px] shrink-0 flex-col gap-1.5">
          <FileUpload
            onChange={setThumbnail}
            initialImageUrl={project.logo || undefined}
            className="h-[160px] w-[240px]"
          />
          <span className="text-center text-xs text-gray-400">
            {t("logoHint")}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-6">
          <div className="flex flex-col gap-1">
            <label className="flex items-center gap-4">
              <span className="shrink-0 text-2xl font-medium text-gray-700">
                {t("name")}
              </span>
              <input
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
                className={`${underlineInput(errors.projectName)} text-gray-900`}
              />
            </label>
            <div className="flex items-center justify-between">
              {errors.projectName ? (
                <span className="text-xs text-red-500">
                  {t("nameRequired")}
                </span>
              ) : (
                <span />
              )}
              <span
                className={`text-xs font-medium ${projectName.length >= MAX_NAME_LENGTH ? "text-red-500" : "text-gray-400"}`}
              >
                {projectName.length}/{MAX_NAME_LENGTH}
              </span>
            </div>
          </div>

          {/* 팀명은 이미 서류로 제출해서 팀장·팀원 모두 수정 불가 — 마우스를 올리거나
              포커스하면 이유를 보여준다. disabled 대신 readOnly 로 둬서 키보드 포커스로도 볼 수 있게 한다. */}
          <div className="group relative flex flex-col gap-1">
            <label className="flex items-center gap-4">
              <span className="flex shrink-0 items-center gap-1.5 text-2xl font-medium text-gray-700">
                {t("teamName")}
                <InfoIcon />
              </span>
              <input
                type="text"
                value={project.teamName}
                readOnly
                aria-describedby="team-name-locked-reason"
                className={`${underlineInput(false)} cursor-not-allowed text-gray-500`}
              />
            </label>
            <span
              id="team-name-locked-reason"
              role="tooltip"
              className="pointer-events-none absolute top-full left-0 z-10 mt-1 w-max max-w-[280px] rounded-lg bg-gray-900 px-3 py-2 text-xs leading-relaxed text-white opacity-0 shadow-lg transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 dark:bg-gray-700"
            >
              {t("teamNameLocked")}
            </span>
          </div>

          {isLeader ? (
            <MemberSearchInput
              grade={project.grade}
              owner={
                me
                  ? {
                      userId: me.userId,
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
            <div className="flex items-start gap-4">
              <div className="flex h-9 shrink-0 items-center">
                <span className="text-2xl font-medium text-gray-700">{t("members")}</span>
              </div>
              <div className="flex flex-1 flex-wrap items-center gap-2">
                {project.members.map((member) => (
                  <NameBadge
                    key={member.userId}
                    id={Number(member.studentNumber)}
                    name={member.name}
                    isEditable={false}
                    color={member.role === "LEADER" ? "yellow" : "gray"}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <span className="text-2xl font-medium text-gray-700">
          {t("description")}
        </span>
        <Textarea
          value={description}
          onChange={handleDescriptionChange}
          rows={8}
          maxLength={MAX_DESCRIPTION_LENGTH}
          title={t("descriptionLimit")}
          className={errors.description ? "border-red-500" : ""}
        />
        <div className="flex items-center justify-between">
          {errors.description ? (
            <span className="text-xs text-red-500">
              {t("descriptionRequired")}
            </span>
          ) : (
            <span />
          )}
          <span className="text-xs font-medium text-gray-700">
            {description.length}/{MAX_DESCRIPTION_LENGTH}
          </span>
        </div>
      </section>

      <div className="flex justify-center">
        <SubmitButton disabled={isPending || isDescPending}>
          {t("submit")}
        </SubmitButton>
      </div>
    </form>
  );
}

function InfoIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-4 w-4 text-gray-400"
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  TeacherTagSelector as SharedTeacherTagSelector,
  type TeacherTagSelectorLabels,
} from "@repo/ui";

import { useGetNoticeTeachers } from "@/entities/notice";
import type { NoticeTeacher } from "@/entities/notice";

export { MAX_TAGGED_TEACHERS } from "@repo/ui";

interface TeacherTagSelectorProps {
  selectedTeachers: NoticeTeacher[];
  onChange: (teachers: NoticeTeacher[]) => void;
  isAllTagged: boolean;
  onAllTaggedChange: (isAllTagged: boolean) => void;
}

// 공용 선생님 태그 선택(@repo/ui)에 학생회 공지용 목록 조회와 next-intl 문구를 연결한다.
export default function TeacherTagSelector(props: TeacherTagSelectorProps) {
  const t = useTranslations("notice.teacherTag");

  // 검색창을 처음 열 때 목록을 불러온다.
  const [hasOpened, setHasOpened] = useState(false);
  const {
    data: teachers,
    isPending,
    isError,
  } = useGetNoticeTeachers(hasOpened);

  const labels: TeacherTagSelectorLabels = {
    allTeachers: t("allTeachers"),
    removeAll: t("removeAll"),
    allNotified: t("allNotified"),
    allOptionHint: t("allOptionHint"),
    removeTeacher: (name) => t("removeTeacher", { name }),
    placeholder: t("placeholder"),
    loading: t("loading"),
    loadError: t("loadError"),
    noMatch: (query) => t("noMatch", { query }),
    empty: t("empty"),
    maxReached: (max) => t("maxReached", { max }),
  };

  return (
    <SharedTeacherTagSelector
      {...props}
      teachers={teachers}
      isPending={isPending}
      isError={isError}
      onOpen={() => setHasOpened(true)}
      labels={labels}
    />
  );
}

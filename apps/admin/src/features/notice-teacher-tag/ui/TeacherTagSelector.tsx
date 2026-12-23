"use client";

import { useState } from "react";
import {
  TeacherTagSelector as SharedTeacherTagSelector,
  type TeacherTagSelectorLabels,
} from "@repo/ui";

import { useGetNoticeTeachers } from "@/entities/notice";
import type { NoticeTeacher } from "@/entities/notice";

export { MAX_TAGGED_TEACHERS } from "@repo/ui";

// 관리자 앱은 공지 화면이 다국어화되어 있지 않아 한국어 문구를 그대로 넘긴다.
const LABELS: TeacherTagSelectorLabels = {
  allTeachers: "선생님 전체",
  removeAll: "선생님 전체 태그 해제",
  allNotified: "모든 선생님에게 알림이 전송됩니다.",
  allOptionHint: "모든 선생님에게 알림",
  removeTeacher: (name) => `${name} 선생님 태그 해제`,
  placeholder: "선생님 이름으로 검색 또는 전체 태그",
  loading: "불러오는 중",
  loadError: "선생님 목록을 불러오지 못했습니다.",
  noMatch: (query) => `'${query}'에 해당하는 선생님이 없습니다.`,
  empty: "태그할 수 있는 선생님이 없습니다.",
  maxReached: (max) =>
    `개별 태그는 최대 ${max}명까지 가능합니다. 더 많은 선생님께 알리려면 '선생님 전체'를 선택하세요.`,
};

interface TeacherTagSelectorProps {
  selectedTeachers: NoticeTeacher[];
  onChange: (teachers: NoticeTeacher[]) => void;
  isAllTagged: boolean;
  onAllTaggedChange: (isAllTagged: boolean) => void;
}

// 공용 선생님 태그 선택(@repo/ui)에 관리자 공지용 목록 조회와 문구를 연결한다.
export default function TeacherTagSelector(props: TeacherTagSelectorProps) {
  // 검색창을 처음 열 때 목록을 불러온다.
  const [hasOpened, setHasOpened] = useState(false);
  const {
    data: teachers,
    isPending,
    isError,
  } = useGetNoticeTeachers(hasOpened);

  return (
    <SharedTeacherTagSelector
      {...props}
      teachers={teachers}
      isPending={isPending}
      isError={isError}
      onOpen={() => setHasOpened(true)}
      labels={LABELS}
    />
  );
}
